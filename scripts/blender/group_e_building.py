"""Build the three illustrative Group E temples for Lesson 06.

Run headless with Blender's glTF Draco exporter enabled:
  blender -b --factory-startup --python scripts/blender/group_e_building.py -- \
      --out public/assets/lesson_06/GroupE_Temples_v002.glb

Optional --uncompressed is intended for a subsequent glTF Draco compression
step when the distribution's Blender lacks libextern_draco (see asset notes).

The 2014 SAHI-Uaxactun photogrammetry (figs XVII-4/5/6, pp. 357–359) informs
relative footprints and west stair/shrine layouts: E-I and E-III are compact
with one shrine; E-II is much broader, with a substantial stair/upper terrace
and several chambers. Widths are approximate, and the intact upper walls,
heights, roofs and surface finish are interpretive, not survey reconstruction.
The viewer bearings in site.ts remain deliberately idealized.

Blender Z-up, +X east, +Y north; glTF Y-up, +X east, -Z north. Each named
root is centred at its own sightline point, ground at z=0, with stairs west.
Do not merge or apply a layout translation to these three independent roots.
"""
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = argv[argv.index('--out') + 1] if '--out' in argv else 'GroupE_Temples_v002.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

STONE, TRIM, DOOR = 0, 1, 2


def stone_images():
    """Original repeating texture: lime-rich masonry with softly recessed joints.

    World-projected UVs repeat every four metres, so a course is ~0.33 m high.
    The deterministic colour/height field uses no external image assets.
    """
    size = 512
    rng = np.random.default_rng(1863)
    y, x = np.mgrid[0:size, 0:size] / size
    field = np.zeros_like(x)
    for freq, strength in ((3, .045), (5, .035), (11, .025), (27, .022), (59, .012)):
        field += strength * np.sin(2 * np.pi * (freq*x + (freq+1)*y) + rng.uniform(0, 2*np.pi))
        field += strength * .55 * np.cos(2 * np.pi * ((freq+2)*x - freq*y) + rng.uniform(0, 2*np.pi))
    ry = (y + field*.014) * 12
    row = np.floor(ry).astype(int)
    rx = (x + (row % 2)*.5/6 + field*.018) * 6
    col = np.floor(rx).astype(int)
    rows = np.abs((ry % 1)-.5)
    cols = np.abs((rx % 1)-.5)
    dist = np.minimum((.5-rows)*.333, (.5-cols)*.667)
    joint = np.clip(dist / .032, 0, 1)
    # Avoid perfectly uniform colour, mortar black lines, or strong decorative motifs.
    tones = rng.uniform(-.043, .043, (12, 6))
    fine = rng.normal(0, .012, x.shape)
    surf = (.73 + field*.48 + fine + tones[row % 12, col % 6]) * (.76 + .24*joint)
    color = np.stack((surf, surf*.925, surf*.79, np.ones_like(surf)), axis=-1)
    height = .03*joint + field*.055 + fine*.013
    dy, dx = np.gradient(height, 4/size)
    nv = np.stack((-dx, -dy, np.ones_like(dx)), axis=-1)
    nv /= np.linalg.norm(nv, axis=-1, keepdims=True)
    normal = np.concatenate((nv*.5 + .5, np.ones((*x.shape, 1))), axis=-1)
    def image(name, pixels, noncolor=False):
        im = bpy.data.images.new(name, size, size, alpha=False)
        if noncolor: im.colorspace_settings.name = 'Non-Color'
        im.pixels.foreach_set(np.clip(pixels, 0, 1).astype(np.float32).ravel())
        im.pack()
        return im
    return image('Limestone_BaseColor', color), image('Limestone_Normal', normal, True)


albedo, normal = stone_images()
materials = []
for name, color, rough in (
    ('Plaster', (0.78, 0.71, 0.59, 1), .93),
    ('Trim', (0.7, 0.64, 0.53, 1), .96),
    ('Doorway', (0.075, 0.062, 0.045, 1), 1.0),
):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Roughness'].default_value = rough
    if name != 'Doorway':
        diffuse = nodes.new('ShaderNodeTexImage')
        diffuse.image = albedo
        links.new(diffuse.outputs['Color'], shader.inputs['Base Color'])
        normals = nodes.new('ShaderNodeTexImage')
        normals.image = normal
        norm = nodes.new('ShaderNodeNormalMap')
        norm.inputs['Strength'].default_value = .65
        links.new(normals.outputs['Color'], norm.inputs['Color'])
        links.new(norm.outputs['Normal'], shader.inputs['Normal'])
    materials.append(mat)


class Temple:
    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()

    def box(self, x0, x1, y0, y1, z0, z1, mat=STONE):
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        verts = res['verts']
        m = Matrix.Translation(Vector(((x0+x1)/2, (y0+y1)/2, (z0+z1)/2))) @ Matrix.Diagonal(
            Vector((x1-x0, y1-y0, z1-z0, 1.0)))
        bmesh.ops.transform(self.bm, matrix=m, verts=verts)
        for face in {f for v in verts for f in v.link_faces}:
            face.material_index = mat

    def terrace(self, x0, x1, h, z0, z1):
        self.box(x0, x1, -h, h, z0, z1-.18)
        self.box(x0-.12, x1+.12, -h-.12, h+.12, z1-.18, z1, TRIM)

    def stairs(self, x0, x1, halfwidth, base, top, steps, rails=False):
        for i in range(steps):
            x = x0+(x1-x0)*i/steps
            xx = x0+(x1-x0)*(i+1)/steps
            z = base+(top-base)*(i+1)/steps
            # Stair risers stop at the next tread; side panels close the profile.
            self.box(x, xx, -halfwidth, halfwidth, base, z)
            if rails:
                self.box(x, xx, halfwidth, halfwidth+.32, base, z+.12, TRIM)
                self.box(x, xx, -halfwidth-.32, -halfwidth, base, z+.12, TRIM)

    def shrine(self, x0, x1, halfwidth, z, height, chambers=1, doorway=1.6):
        floor = z+.16
        self.box(x0-.32, x1+.32, -halfwidth-.32, halfwidth+.32, z, floor, TRIM)
        wall = .54
        self.box(x1-wall, x1, -halfwidth, halfwidth, floor, floor+height)
        self.box(x0, x1-wall, -halfwidth, -halfwidth+wall, floor, floor+height)
        self.box(x0, x1-wall, halfwidth-wall, halfwidth, floor, floor+height)
        # One centered west entrance, flanked by wall masses. Subdivided central
        # temple interior is illustrative; no invented glyphs or iconography.
        self.box(x0, x0+wall, -halfwidth, -doorway/2, floor, floor+height)
        self.box(x0, x0+wall, doorway/2, halfwidth, floor, floor+height)
        self.box(x0, x0+wall, -doorway/2, doorway/2, floor+height-.52, floor+height, TRIM)
        if chambers == 3:
            for divider in (-halfwidth/3, halfwidth/3):
                self.box(x0+wall+.65, x1-wall, divider-.25, divider+.25, floor, floor+height)
        # Dark recessed wall visible through portal, not a painted black doorway.
        self.box(x1-wall-.025, x1-wall, -doorway/2, doorway/2, floor+.02, floor+height-.18, DOOR)
        self.box(x0-.43, x1+.43, -halfwidth-.43, halfwidth+.43, floor+height, floor+height+.26, TRIM)
        self.box(x0-.24, x1+.24, -halfwidth-.24, halfwidth+.24, floor+height+.26, floor+height+.62)
        self.box(x0-.39, x1+.39, -halfwidth-.39, halfwidth+.39, floor+height+.62, floor+height+.76, TRIM)

    def finish(self):
        # Small stone edge bevels catch the dawn light; all dimensions remain
        # much larger than this offset, keeping the model lightweight.
        bmesh.ops.bevel(self.bm, geom=list(self.bm.edges), offset=.055, segments=1,
                        affect='EDGES', clamp_overlap=True)
        self.bm.normal_update()
        uv = self.bm.loops.layers.uv.new('MasonryUV')
        for f in self.bm.faces:
            n = f.normal
            axis = max(range(3), key=lambda i: abs(n[i]))
            for loop in f.loops:
                x,y,z = loop.vert.co
                # Each upright face gets horizontal U and vertical V.
                if axis == 0: u,v = y,z
                elif axis == 1: u,v = x,z
                else: u,v = x,y
                loop[uv].uv = (u/4, v/4)
        mesh = bpy.data.meshes.new(self.name+'_Structure')
        self.bm.to_mesh(mesh)
        self.bm.free()
        for material in materials: mesh.materials.append(material)
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        print(self.name, 'dimensions', obj.dimensions[:], 'tris', sum(len(p.vertices)-2 for p in mesh.polygons))


# E-I: compact, broad entrance court and rear single chamber (plan XVII-4).
e1 = Temple('E-I')
e1.terrace(-4.7, 5.7, 5.2, 0, 1.2)
e1.terrace(-3.9, 5.1, 4.6, 1.2, 2.0)
e1.stairs(-6.8, -3.9, 1.8, 0, 2.0, 6)
e1.shrine(-.65, 3.9, 3.1, 2.0, 3.0, doorway=1.65)
e1.finish()

# E-II: central structure, substantially broader forecourt and broad west
# elevation stair followed by a narrower upper stair toward the shrine.
e2 = Temple('E-II')
e2.terrace(-5.8, 8.7, 8.4, 0, 2.8)
e2.terrace(-1.7, 7.8, 7.2, 2.8, 4.5)
e2.stairs(-12.1, -5.8, 5.7, 0, 2.8, 12)
e2.stairs(-5.1, -1.7, 1.8, 2.8, 4.5, 7, rails=True)
e2.shrine(1.0, 6.4, 5.0, 4.5, 3.2, chambers=3, doorway=2.0)
e2.finish()

# E-III: south temple, a wider west stair and shallower shrine rear zone
# than E-I (plan XVII-6); keep its educational sightline distinct and centred.
e3 = Temple('E-III')
e3.terrace(-4.8, 5.8, 5.5, 0, 1.1)
e3.terrace(-3.8, 5.0, 4.7, 1.1, 1.95)
e3.stairs(-6.9, -3.8, 2.1, 0, 1.95, 6)
e3.shrine(-.3, 3.85, 3.2, 1.95, 3.1, doorway=1.8)
e3.finish()

bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True,
    export_yup=True, export_apply=True, export_materials='EXPORT', export_tangents=True,
    export_draco_mesh_compression_enable='--uncompressed' not in argv,
    export_draco_mesh_compression_level=6)
print('EXPORTED', out)
