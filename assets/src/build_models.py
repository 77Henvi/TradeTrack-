"""Builds the TrackTrade intro models and exports assets/intro.glb.
Run: blender --background --factory-startup --python build_models.py -- <out.glb> [preview.png]
Everything is generated in a fresh scene, so no open file is touched."""
import bpy, bmesh, math, sys
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT, PREVIEW = args[0], (args[1] if len(args) > 1 else None)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
R = 1.55          # coin radius, same as COIN_R in the engine
TAU = math.tau


def material(name, color, metal, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    return m


M = {
    'body': material('coin_body', (0.030, 0.027, 0.026), 1.0, 0.34),
    'face': material('coin_face', (0.055, 0.048, 0.045), 1.0, 0.42),
    'trim': material('coin_trim', (0.95, 0.36, 0.15), 1.0, 0.22),
    'mark': material('coin_mark', (1.0, 0.115, 0.02), 0.55, 0.26),
    'candle': material('candle', (0.8, 0.8, 0.8), 0.2, 0.35),
    'slab': material('slab', (0.03, 0.03, 0.032), 0.6, 0.35),
}


def add(name, bm, mat, smooth=35):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    me.materials.append(M[mat])
    scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    for o in scene.objects: o.select_set(o is ob)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(smooth)) if smooth else bpy.ops.object.shade_flat()
    return ob


def lathe(bm, prof, seg, radius_of=None):
    """prof: [(r, z)] outer silhouette, revolved around Z."""
    rings = []
    for k, (r, z) in enumerate(prof):
        ring = []
        for i in range(seg):
            a = TAU * i / seg
            rr = radius_of(k, i, r) if radius_of else r
            ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), z)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    return rings


def arc(cx, cz, r, a0, a1, n):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# 1. Coin body: raised rolled rim and a stepped well on both sides
T = 0.17          # half thickness at the rim
bm = bmesh.new()
half = [(R * 0.80, 0.085), (R * 0.815, 0.088)] + arc(R * 0.845, 0.100, 0.022, 200, 90, 3)
half += [(R * 0.868, 0.122)] + arc(R * 0.90, T - 0.045, 0.045, 180, 90, 5) + arc(R - 0.060, T - 0.060, 0.060, 90, 0, 6)
lathe(bm, half, 160)
back = [(r, -z) for r, z in half]
lathe(bm, back, 160)
add('coin_body', bm, 'body')

# 2. Reeded edge: 120 flat-topped ridges
bm = bmesh.new()
N = 120
pat = [0.0, 0.020, 0.020, 0.0]       # valley, rise, top, fall
edge_z = T - 0.060
lathe(bm, [(R, edge_z), (R, edge_z - 0.012), (R, -edge_z + 0.012), (R, -edge_z)], N * 4,
      lambda k, i, r: r + (pat[i % 4] if k in (1, 2) else -0.004))
add('coin_edge', bm, 'body', 20)

# 3. Spun metal face with its own UVs (baked occlusion goes here)
bm = bmesh.new()
rings = lathe(bm, [(0.02, 0.085), (R * 0.4, 0.085), (R * 0.805, 0.085)], 96)
bm.faces.new(rings[0])
uv = bm.loops.layers.uv.new('UVMap')
for f in bm.faces:
    for l in f.loops:
        l[uv].uv = (l.vert.co.x / (2 * R * 0.805) + 0.5, l.vert.co.y / (2 * R * 0.805) + 0.5)
face = add('coin_face', bm, 'face')

# 4. Copper trim: thin ring at the foot of the rim + 60 index marks
bm = bmesh.new()
cx, cz, r0 = R * 0.868, 0.124, 0.014
lathe(bm, [(cx + r0 * math.cos(a), cz + r0 * math.sin(a)) for a in [TAU * i / 8 for i in range(9)]], 128)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
for i in range(60):
    a, major = TAU * i / 60, i % 5 == 0
    length, width = (0.105, 0.017) if major else (0.050, 0.009)
    r1 = R * 0.775
    c, s = math.cos(a), math.sin(a)
    def P(r, t, z): return bm.verts.new((r * c - t * s, r * s + t * c, z))
    lo = [P(r1 - length, -width / 2, 0.084), P(r1, -width / 2, 0.084), P(r1, width / 2, 0.084), P(r1 - length, width / 2, 0.084)]
    e = width * 0.25
    hi = [P(r1 - length + e, -width / 2 + e, 0.098), P(r1 - e, -width / 2 + e, 0.098), P(r1 - e, width / 2 - e, 0.098), P(r1 - length + e, width / 2 - e, 0.098)]
    bm.faces.new(hi)
    for k in range(4): bm.faces.new((lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k]))
add('coin_trim', bm, 'trim')


def tri(size, corner, per=6):
    """Rounded triangle outline (circumradius size), counter-clockwise, apex up."""
    pts = []
    for k in range(3):
        a = math.radians(90 + 120 * k)
        c = Vector((math.cos(a), math.sin(a))) * (size - 2 * corner)
        for i in range(per + 1):
            b = a + math.radians(-60 + 120 * i / per)
            pts.append(c + Vector((math.cos(b), math.sin(b))) * corner)
    return pts


# 5. The mark: a three-facet peak, so each side catches the light differently. Silhouette = the nav logo.
bm = bmesh.new()
base = 0.085
levels = [(0.800, 0.050, base - 0.002), (0.800, 0.050, base + 0.050), (0.782, 0.046, base + 0.068), (0.762, 0.042, base + 0.074)]
loops = [[bm.verts.new((p.x, p.y, z)) for p in tri(s, c)] for s, c, z in levels]
for a, b in zip(loops, loops[1:]):
    for i in range(len(a)):
        j = (i + 1) % len(a)
        bm.faces.new((a[i], a[j], b[j], b[i]))
top = [bm.verts.new((p.x, p.y, base + 0.235)) for p in tri(0.060, 0.012)]
for i in range(len(top)):
    j = (i + 1) % len(top)
    bm.faces.new((loops[-1][i], loops[-1][j], top[j], top[i]))
bm.faces.new(top)
mark = add('coin_mark', bm, 'mark', 22)

# thin outline around the mark, echoing the double triangle of the loader
bm = bmesh.new()
outer = [(1.010, 0.072, base - 0.002), (1.010, 0.072, base + 0.016), (1.002, 0.070, base + 0.022), (0.980, 0.062, base + 0.022), (0.972, 0.060, base + 0.016), (0.972, 0.060, base - 0.002)]
loops = [[bm.verts.new((p.x, p.y, z)) for p in tri(s, c)] for s, c, z in outer]
for a, b in zip(loops, loops[1:]):
    for i in range(len(a)):
        j = (i + 1) % len(a)
        bm.faces.new((a[i], a[j], b[j], b[i]))
add('coin_outline', bm, 'trim', 30)


def rounded_box(name, sx, sy, sz, bevel, seg, mat):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect='EDGES')
    return add(name, bm, mat, 40)


def slab(name, w, h, depth, corner, edge, mat):
    """Card: rounded corners in the plane, small bevel front and back. Z faces the viewer."""
    def outline(inset):
        pts, c = [], corner - inset
        for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for i in range(9):
                a = math.radians(a0 + 90 * i / 8)
                pts.append((sx * (w / 2 - corner) + c * math.cos(a), sy * (h / 2 - corner) + c * math.sin(a)))
        return pts
    bm = bmesh.new()
    d = depth / 2
    prof = [(edge, -d), (edge * 0.3, -d + edge * 0.3), (0, -d + edge), (0, d - edge), (edge * 0.3, d - edge * 0.3), (edge, d)]
    loops = [[bm.verts.new((x, y, z)) for x, y in outline(i)] for i, z in prof]
    for a, b in zip(loops, loops[1:]):
        for i in range(len(a)):
            j = (i + 1) % len(a)
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(loops[-1]); bm.faces.new(list(reversed(loops[0])))
    return add(name, bm, mat, 40)


# 6. Candle parts are unit sized; the engine stretches them per trade
rounded_box('candle_body', 1, 1, 1, 0.07, 2, 'candle')
bm = bmesh.new()
lathe(bm, [(0.0001, -0.5), (0.35, -0.492), (0.5, -0.47), (0.5, 0.47), (0.35, 0.492), (0.0001, 0.5)], 12)
add('candle_wick', bm, 'candle', 40)
slab('card', 1.586, 1.0, 0.034, 0.075, 0.010, 'slab')

# Occlusion bake for the coin face
scene.render.engine = 'CYCLES'
scene.cycles.samples = 96
scene.world = bpy.data.worlds.new('w')
scene.world.light_settings.distance = 0.30
img = bpy.data.images.new('coin_ao', 512, 512)
nt = M['face'].node_tree
node = nt.nodes.new('ShaderNodeTexImage'); node.image = img
nt.nodes.active = node
for o in scene.objects: o.select_set(False); o.hide_render = not o.name.startswith('coin')
face.select_set(True); bpy.context.view_layer.objects.active = face
bpy.ops.object.bake(type='AO', margin=6)
img.file_format = 'JPEG'
nt.links.new(node.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])

tris = {}
dg = bpy.context.evaluated_depsgraph_get()
for o in scene.objects:
    o.hide_render = False
    m = o.evaluated_get(dg).to_mesh(); m.calc_loop_triangles(); tris[o.name] = len(m.loop_triangles)
print('TRIS', tris, sum(tris.values()))

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=False, export_image_format='JPEG',
                          export_jpeg_quality=82, export_animations=False, export_tangents=False,
                          export_meshopt_compression_enable=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend'))

if PREVIEW:
    for n in ('candle_body', 'candle_wick', 'card'): bpy.data.objects[n].hide_render = True
    scene.cycles.samples = 48; scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = 560
    def area(loc, size, sy, power, col):
        l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy; l.energy = power; l.color = col
        o = bpy.data.objects.new('a', l); o.location = loc; scene.collection.objects.link(o)
        o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((0, 4, 3.5), 5, 1.2, 260, (1, .95, .9)); area((-4, 0, 1.5), 1, 5, 150, (1, .45, .2)); area((4, -1, 3), 1, 4, 90, (1, 1, 1))
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); scene.collection.objects.link(cam); scene.camera = cam
    cam.location = (1.9, -0.7, 5.2); cam.rotation_euler = (-Vector(cam.location)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 50
    scene.render.filepath = PREVIEW; bpy.ops.render.render(write_still=True)
