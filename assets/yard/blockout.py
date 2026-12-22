"""Builds the tour property and renders, for each camera stop, a layout image and a depth map.

Run: /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P assets/yard/blockout.py -- OUT_DIR [LONG_SIDE] [SHOT,SHOT]
Every stop is rendered wide (16:9, desktop) and tall (9:16, phones). The layout images are the
composition references for the photoreal frames. The depth maps and cameras.json rebuild the scene in
the web tour (see pack.py). Units are metres: +x right, +y away from the street, z up.
"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
OUT = Path(args[0])
LONG = int(args[1]) if len(args) > 1 else 1600
SHORT = round(LONG * 9 / 16)
ONLY = set(args[2].split(",")) if len(args) > 2 else None  # cameras.json always covers every shot
OUT.mkdir(parents=True, exist_ok=True)
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def material(name, rgb, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    return m


M = {
    "turf": material("turf", (0.10, 0.24, 0.045)),
    "stripe": material("stripe", (0.17, 0.34, 0.07)),
    "brick": material("brick", (0.30, 0.13, 0.09)),
    "siding": material("siding", (0.62, 0.60, 0.55)),
    "roof": material("roof", (0.07, 0.07, 0.075)),
    "trim": material("trim", (0.85, 0.85, 0.83)),
    "glass": material("glass", (0.05, 0.08, 0.10), 0.15),
    "door": material("door", (0.03, 0.09, 0.06), 0.4),
    "asphalt": material("asphalt", (0.075, 0.075, 0.08)),
    "concrete": material("concrete", (0.48, 0.47, 0.44)),
    "cedar": material("cedar", (0.33, 0.20, 0.11)),
    "mulch": material("mulch", (0.055, 0.03, 0.02)),
    "bark": material("bark", (0.12, 0.09, 0.07)),
    "leaf": material("leaf", (0.10, 0.22, 0.04)),
    "shrub": material("shrub", (0.05, 0.14, 0.04)),
    "bloom": material("bloom", (0.55, 0.40, 0.75)),
    "stone": material("stone", (0.40, 0.38, 0.35)),
}


def box(name, x0, x1, y0, y1, z0, z1, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object
    o.name, o.scale = name, (x1 - x0, y1 - y0, z1 - z0)
    o.data.materials.append(M[mat])
    return o


def mesh(name, verts, faces, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new(name, me)
    o.data.materials.append(M[mat])
    scene.collection.objects.link(o)
    return o


def gable(name, x0, x1, y0, y1, z0, h, over, mat, end_mat):
    """Gable roof with the ridge along y, so the gable end faces the street."""
    xm = (x0 + x1) / 2
    a, b, c, d = x0 - over, x1 + over, y0 - over, y1 + over
    drop = h * over / (xm - x0)
    t = 0.18
    v = [(a, c, z0 - drop), (xm, c, z0 + h), (b, c, z0 - drop), (a, d, z0 - drop), (xm, d, z0 + h), (b, d, z0 - drop)]
    v += [(x, y, z + t) for x, y, z in v]
    f = [(0, 1, 4, 3), (1, 2, 5, 4), (6, 9, 10, 7), (7, 10, 11, 8), (0, 6, 7, 1), (1, 7, 8, 2),
         (3, 4, 10, 9), (4, 5, 11, 10), (0, 3, 9, 6), (2, 8, 11, 5)]
    mesh(name, v, f, mat)
    for y in (y0, y1):
        mesh(name + "_end", [(x0, y, z0), (x1, y, z0), (xm, y, z0 + h)], [(0, 1, 2)], end_mat)


def window(x, z, w, h, y, face=-1):
    d = 0.06 * face
    lo, hi = sorted((y, y + d))
    box("win_trim", x - w / 2 - 0.09, x + w / 2 + 0.09, lo, hi, z - 0.09, z + h + 0.09, "trim")
    lo, hi = sorted((y + d, y + 1.4 * d))
    box("win_glass", x - w / 2, x + w / 2, lo, hi, z, z + h, "glass")
    lo, hi = sorted((y + 1.4 * d, y + 1.7 * d))
    box("win_bar", x - 0.025, x + 0.025, lo, hi, z, z + h, "trim")


def blob(x, y, z, r, mat, squash=1.0, detail=4, rough=0.18):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=detail, radius=r, location=(x, y, z))
    o = bpy.context.object
    for v in o.data.vertices:
        v.co *= 1 + random.uniform(-rough, rough)
        v.co.z *= squash
    o.data.materials.append(M[mat])
    return o


# Ground, street, sidewalk
box("ground", -60, 60, -13.2, 70, -0.3, 0.0, "turf")
box("street", -60, 60, -26, -17.2, -0.32, -0.12, "asphalt")
box("curb", -60, 60, -17.2, -17.0, -0.3, 0.02, "concrete")
box("boulevard", -60, 60, -17.0, -14.8, -0.3, 0.0, "turf")
box("sidewalk", -60, 60, -14.8, -13.2, -0.3, 0.025, "concrete")

# Mowing stripes on the front and back lawns
for i in range(0, 14, 2):
    x = -7.9 + i * 0.62
    box("stripe", x, x + 0.62, -13.15, -1.75, 0.0, 0.004, "stripe")
for i in range(0, 26, 2):
    x = -7.9 + i * 0.62
    box("stripe", x, min(x + 0.62, 7.9), 13.6, 22.4, 0.0, 0.004, "stripe")

# Driveway, front walk, porch step
box("drive", 1.5, 6.6, -17.0, -3.0, -0.2, 0.03, "asphalt")
box("walk", -0.9, 1.5, -3.9, -2.8, -0.2, 0.045, "concrete")
box("walk2", -0.9, 0.5, -2.8, -1.3, -0.2, 0.045, "concrete")
box("step", -1.0, 0.9, -1.4, 0.0, -0.1, 0.18, "concrete")

# House: brick lower storey, siding upper, garage forward on the right
box("lower", -5.6, 6.6, 0, 10, 0, 2.9, "brick")
box("upper", -5.6, 6.6, 0, 10, 2.9, 5.6, "siding")
gable("roof", -5.6, 6.6, 0, 10, 5.6, 3.1, 0.45, "roof", "siding")
box("garage", 1.3, 6.6, -3.0, 0, 0, 2.9, "brick")
gable("garage_roof", 1.3, 6.6, -3.0, 0.4, 2.9, 1.5, 0.35, "roof", "siding")
box("garage_door_trim", 1.75, 6.15, -3.06, -3.0, 0.0, 2.4, "trim")
for i in range(4):
    box("garage_door", 1.88, 6.02, -3.1, -3.05, 0.03 + i * 0.57, 0.57 + i * 0.57, "siding")
box("door_trim", -0.75, 0.65, -0.05, 0, 0.18, 2.5, "trim")
box("door", -0.58, 0.48, -0.1, -0.05, 0.2, 2.35, "door")
window(-3.4, 0.95, 2.1, 1.45, 0)
for x in (-3.6, -0.1, 3.9):
    window(x, 3.55, 1.35, 1.3, 0)
for x in (-3.6, 3.8):
    window(x, 3.55, 1.4, 1.3, 10, 1)
window(-3.4, 0.95, 1.8, 1.4, 10, 1)
box("patio_door", 0.5, 2.7, 10, 10.08, 0.1, 2.3, "glass")

# Neighbours, to close off the street view
for s in (-1, 1):
    cx = s * 15.6
    box("n_lower", cx - 5.2, cx + 5.2, 0.6, 10, 0, 2.9, "brick")
    box("n_upper", cx - 5.2, cx + 5.2, 0.6, 10, 2.9, 5.4, "siding")
    gable("n_roof", cx - 5.2, cx + 5.2, 0.6, 10, 5.4, 2.9, 0.4, "roof", "siding")
    for x in (cx - 2.6, cx + 2.6):
        window(x, 1.0, 1.7, 1.4, 0.6)
        window(x, 3.5, 1.4, 1.3, 0.6)

# Front bed: curved stone edge, mulch, shrubs, blooms
bed = [(-5.9, -0.02), (-1.2, -0.02), (-1.2, -1.2)]
bed += [(-1.2 - 4.7 * t, -1.45 - 0.35 * math.sin(math.pi * t)) for t in [i / 14 for i in range(1, 15)]]
mesh("bed", [(x, y, 0.05) for x, y in bed], [tuple(range(len(bed)))], "mulch")
for i in range(3, len(bed) - 1):
    (x0, y0), (x1, y1) = bed[i], bed[i + 1]
    o = box("edge", -0.18, 0.18, -0.07, 0.07, 0, 0.11, "stone")
    o.location = ((x0 + x1) / 2, (y0 + y1) / 2, 0.055)
    o.rotation_euler.z = math.atan2(y1 - y0, x1 - x0)
for x, r in ((-5.2, 0.48), (-4.15, 0.38), (-3.1, 0.42), (-2.0, 0.36)):
    blob(x, -0.6, r * 0.8, r, "shrub", 0.85)
for i in range(16):
    x = -5.5 + i * 0.27
    blob(x, -1.2 + random.uniform(-0.08, 0.08), 0.2, 0.11, "bloom" if i % 3 else "shrub", 1.2, 2)

# Maple on the front lawn
bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.24, radius2=0.13, depth=2.7, location=(-5.4, -7.8, 1.35))
bpy.context.object.data.materials.append(M["bark"])
for i in range(22):
    a, r = i * 2.4, 1.95 * math.sqrt(i / 22)
    blob(-5.4 + r * math.cos(a), -7.8 + r * math.sin(a), 3.75 + 2.3 * (1 - r / 2.1) + random.uniform(-0.3, 0.4), 1.1, "leaf", 0.9, 4, 0.12)

# Back yard: patio, cedar fence, rear bed, trees behind
box("patio", -0.8, 4.6, 10.0, 13.4, -0.1, 0.05, "concrete")
for i in range(1, 4):
    box("joint", -0.8, 4.6, 10 + i * 0.85, 10.015 + i * 0.85, 0.05, 0.052, "asphalt")


def fence(p, q):
    p, q = Vector(p), Vector(q)
    n = int((q - p).length / 0.152)
    along = abs((q - p).x) > abs((q - p).y)
    for i in range(n):
        c = p + (q - p) * ((i + 0.5) / n)
        dx, dy = (0.069, 0.012) if along else (0.012, 0.069)
        box("board", c.x - dx, c.x + dx, c.y - dy, c.y + dy, 0.05, 1.8 + random.uniform(-0.008, 0.008), "cedar")


fence((-8, 1.5), (-8, 24))
fence((8, 1.5), (8, 24))
fence((-8, 24), (8, 24))
box("rear_bed", -7.9, 7.9, 22.6, 23.9, 0, 0.06, "mulch")
for i in range(9):
    blob(-7 + i * 1.75, 23.3, 0.42, random.uniform(0.4, 0.62), "shrub", 0.95)
for i in range(11):
    x = -20 + i * 4 + random.uniform(-0.8, 0.8)
    for _ in range(4):
        blob(x + random.uniform(-1, 1), 31 + random.uniform(-1.5, 1.5), random.uniform(3.2, 5.8), 1.9, "leaf", 1, 3)

# Light: late-morning sun from the front left, soft sky fill
sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
sun.data.energy, sun.data.angle = 3.6, math.radians(1.2)
sun.rotation_euler = (math.radians(50), 0, math.radians(-38))
scene.collection.objects.link(sun)
world = bpy.data.worlds.new("sky")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.45, 0.62, 0.85, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.75
scene.world = world

# name: position, look-at, focal length (mm), near and far for the depth map
WIDE = {
    "arrive": ((-6.6, -20.4, 1.65), (0.6, -1.0, 2.35), 27, 3.0, 45),
    "mow": ((-3.4, -13.4, 0.62), (-1.9, -1.0, 1.0), 25, 0.8, 30),
    "edge": ((0.55, -12.4, 0.5), (2.0, -3.0, 0.72), 28, 0.7, 30),
    "leaves": ((-1.5, -11.4, 1.25), (-5.6, -6.6, 1.0), 27, 1.5, 35),
    "garden": ((-1.4, -3.9, 1.15), (-4.0, -0.5, 0.62), 30, 1.2, 14),
    "home": ((3.6, 11.0, 1.62), (-2.6, 21.0, 0.75), 24, 1.2, 45),
}
# Phones: the subject sits in the upper half so the copy has lawn behind it.
TALL = {
    "arrive": ((-1.7, -17.9, 1.6), (-0.1, -1.0, 0.75), 24, 1.8, 45),
    "mow": ((-3.0, -13.4, 0.8), (-1.3, -1.0, 0.2), 24, 0.7, 30),
    "edge": ((0.9, -12.6, 0.8), (1.9, -3.0, 0.0), 24, 0.7, 30),
    "leaves": ((-2.6, -12.9, 1.35), (-5.2, -7.4, 0.7), 24, 1.2, 35),
    "garden": ((-1.7, -4.3, 1.4), (-3.7, -0.7, 0.3), 25, 1.0, 14),
    "home": ((2.2, 12.5, 1.6), (-1.3, 21.0, 0.1), 23, 1.1, 45),
}
SHOTS = [(name, *shot, False) for name, shot in WIDE.items()]
SHOTS += [(f"{name}-tall", *shot, True) for name, shot in TALL.items()]

scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.cycles.device = "GPU"
except Exception as err:  # CPU still works, only slower
    print("GPU unavailable:", err)
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = "PNG"


def depth_material(near, far):
    """White at `near`, black at `far`, linear in 1/z so close detail gets the precision."""
    m = bpy.data.materials.new("depth")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    cam, inv, rng = n.new("ShaderNodeCameraData"), n.new("ShaderNodeMath"), n.new("ShaderNodeMapRange")
    emit, out = n.new("ShaderNodeEmission"), n.new("ShaderNodeOutputMaterial")
    inv.operation = "DIVIDE"
    inv.inputs[0].default_value = 1.0
    l.new(cam.outputs["View Z Depth"], inv.inputs[1])
    rng.inputs["From Min"].default_value, rng.inputs["From Max"].default_value = 1 / far, 1 / near
    l.new(inv.outputs[0], rng.inputs["Value"])
    l.new(rng.outputs["Result"], emit.inputs["Color"])
    l.new(emit.outputs[0], out.inputs["Surface"])
    return m


layer = scene.view_layers[0]
cameras = {}
for name, pos, look, lens, near, far, tall in SHOTS:
    w, h = (SHORT, LONG) if tall else (LONG, SHORT)
    scene.render.resolution_x, scene.render.resolution_y = w, h
    cam = bpy.data.objects.new(name, bpy.data.cameras.new(name))
    cam.location = pos
    cam.rotation_euler = (Vector(look) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens, cam.data.clip_start = lens, 0.05  # the 36 mm sensor spans the longer side
    scene.collection.objects.link(cam)
    scene.camera = cam
    q = cam.rotation_euler.to_quaternion()
    half = 18 / lens
    cameras[name] = {
        "pos": [round(v, 5) for v in pos],
        "quat": [round(v, 6) for v in (q.x, q.y, q.z, q.w)],
        # Half extents of the picture one metre in front of the lens
        "tan": [round(half * w / LONG, 6), round(half * h / LONG, 6)],
        "near": near,
        "far": far,
    }
    if ONLY and name not in ONLY:
        continue

    layer.material_override = None
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.75
    scene.view_settings.view_transform = "AgX"
    scene.cycles.samples, scene.cycles.pixel_filter_type = 48, "BLACKMAN_HARRIS"
    scene.cycles.use_denoising = True
    scene.render.image_settings.color_mode, scene.render.image_settings.color_depth = "RGB", "8"
    scene.render.filepath = str(OUT / f"{name}-layout.png")
    bpy.ops.render.render(write_still=True)

    # One unfiltered sample per pixel, so no depth is a blend of two surfaces.
    layer.material_override = depth_material(near, far)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.0
    scene.view_settings.view_transform = "Raw"
    scene.cycles.samples, scene.cycles.pixel_filter_type = 1, "BOX"
    scene.cycles.use_denoising = False
    scene.render.image_settings.color_mode, scene.render.image_settings.color_depth = "BW", "16"
    scene.render.filepath = str(OUT / f"{name}-depth.png")
    bpy.ops.render.render(write_still=True)

(OUT / "cameras.json").write_text(json.dumps(cameras, indent=1))
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "property.blend"))
