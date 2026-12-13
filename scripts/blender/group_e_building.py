"""Build the illustrative Group E temple used for E-I, E-II and E-III in Lesson 06.

Run headless:
  blender -b --factory-startup --python scripts/blender/group_e_building.py -- \
      --out public/assets/lesson_06/GroupE_Building_v001.glb

Frame: Blender Z-up, +X east, +Y north. The glTF exporter converts to Y-up so the
result matches the app (north = -Z, east = +X). Origin = centre of the base on the
platform top. The stair faces west, toward the observer on E-VII-sub.

This is a simplified, illustrative building (stepped base, stair with side rails,
a one-room shrine with a doorway, roof slab and roof comb). It is NOT a survey-accurate
reconstruction of E-I, E-II or E-III.
"""
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
out = argv[argv.index("--out") + 1] if "--out" in argv else "GroupE_Building_v001.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)

PLASTER, TRIM, DOOR = 0, 1, 2
bm = bmesh.new()


def box(x0, x1, y0, y1, z0, z1, mat):
    """Axis-aligned box from min/max corners, faces tagged with a material slot."""
    res = bmesh.ops.create_cube(bm, size=1.0)
    verts = res["verts"]
    m = Matrix.Translation(Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))) @ Matrix.Diagonal(
        Vector((x1 - x0, y1 - y0, z1 - z0, 1.0))
    )
    bmesh.ops.transform(bm, matrix=m, verts=verts)
    for f in {f for v in verts for f in v.link_faces}:
        f.material_index = mat


# --- stepped base -----------------------------------------------------------
T1 = 2.2   # first terrace top
T2 = 4.2   # second terrace top
PL = 4.6   # summit plinth top
box(-5.0, 5.0, -5.0, 5.0, 0.0, T1, PLASTER)
box(-4.0, 4.0, -4.0, 4.0, T1, T2, PLASTER)
box(-3.2, 3.2, -3.2, 3.2, T2, PL, TRIM)

# --- west stair (9 steps up to the second terrace) with side rails ----------
N, RISE, TREAD = 9, T2 / 9, 0.5
for i in range(N):
    x_far = -4.0 - TREAD * (N - i)
    x_near = x_far + TREAD
    h = RISE * (i + 1)
    box(x_far, x_near, -1.7, 1.7, 0.0, h, PLASTER)
    for y0, y1 in ((1.7, 2.3), (-2.3, -1.7)):
        box(x_far, x_near, y0, y1, 0.0, h + 0.25, TRIM)

# --- shrine: piers, lintel, side/back walls, dark interior ------------------
box(-2.4, -1.8, -2.6, -0.8, PL, 7.0, PLASTER)
box(-2.4, -1.8, 0.8, 2.6, PL, 7.0, PLASTER)
box(-2.4, -1.8, -0.8, 0.8, 6.3, 7.0, TRIM)
box(-2.4, 2.4, -2.6, -2.0, PL, 7.0, PLASTER)
box(-2.4, 2.4, 2.0, 2.6, PL, 7.0, PLASTER)
box(1.8, 2.4, -2.6, 2.6, PL, 7.0, PLASTER)
box(-1.79, 1.79, -1.99, 1.99, PL, 6.99, DOOR)

# --- roof slab and roof comb ------------------------------------------------
box(-2.8, 2.8, -3.0, 3.0, 7.0, 7.4, TRIM)
box(-0.4, 0.4, -2.2, 2.2, 7.4, 8.0, PLASTER)

mesh = bpy.data.meshes.new("GroupE_Building")
bm.normal_update()
bm.to_mesh(mesh)
bm.free()

for name, rgba, rough in (
    ("Plaster", (0.92, 0.88, 0.76, 1.0), 0.92),
    ("Trim", (0.80, 0.71, 0.54, 1.0), 0.95),
    ("Doorway", (0.05, 0.04, 0.03, 1.0), 1.0),
):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    mesh.materials.append(mat)

obj = bpy.data.objects.new("GroupE_Building", mesh)
bpy.context.scene.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format="GLB",
    use_selection=True,
    export_yup=True,
    export_apply=True,
    export_materials="EXPORT",
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
)
dims = obj.dimensions
print(f"EXPORTED {out}  dims(m)={dims.x:.2f} x {dims.y:.2f} x {dims.z:.2f}  tris={sum(len(p.vertices) - 2 for p in mesh.polygons)}")
