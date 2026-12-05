"""Validate Fallen City 2 Blender source scenes before GLB export.

Run:
  blender -b fallen-city-block.blend --python tools/validate_fallen_city_assets.py -- --kind environment
  blender -b player-survivor.blend --python tools/validate_fallen_city_assets.py -- --kind character

The script checks the handoff contract; it does not replace visual review or an in-engine test.
"""
from __future__ import annotations

import argparse
import sys
import bpy


def arguments():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--kind", choices=("environment", "character"), required=True)
    return parser.parse_args(argv)


def fail(errors: list[str], message: str) -> None:
    errors.append(message)
    print(f"[FAIL] {message}")


def check_environment(errors: list[str]) -> None:
    spawn = bpy.data.objects.get("player_spawn")
    if spawn is None:
        fail(errors, "Missing Empty/object named exactly 'player_spawn'.")
    elif spawn.type not in {"EMPTY", "MESH"}:
        fail(errors, "player_spawn must be an Empty or a mesh marker object.")

    colliders = [obj for obj in bpy.data.objects if obj.type == "MESH" and obj.name.lower().startswith("col_")]
    if not colliders:
        fail(errors, "No static collision meshes found; name them with the col_ prefix.")
    for obj in colliders:
        if obj.hide_render is False:
            print(f"[WARN] {obj.name}: set hide_render=true for export if it is collision-only.")
        if len(obj.data.polygons) == 0:
            fail(errors, f"Collider {obj.name} has no polygons.")
        if obj.rigid_body and obj.rigid_body.type != "PASSIVE":
            fail(errors, f"Collider {obj.name} must not be an active rigid body.")

    render_meshes = [obj for obj in bpy.data.objects if obj.type == "MESH" and not obj.name.lower().startswith("col_")]
    if len(render_meshes) < 3:
        fail(errors, "Environment needs at least three authored render meshes; inspect the block composition.")


def check_character(errors: list[str]) -> None:
    armatures = [obj for obj in bpy.data.objects if obj.type == "ARMATURE"]
    if not armatures:
        fail(errors, "No humanoid Armature found in the character scene.")
    skinned_meshes = [
        obj for obj in bpy.data.objects if obj.type == "MESH"
        and any(mod.type == "ARMATURE" for mod in obj.modifiers)
    ]
    if not skinned_meshes:
        fail(errors, "No mesh has an Armature modifier; the hero model must be skinned.")

    required = {"Idle", "Walk", "Run", "Jump", "Land", "Interact"}
    available = {action.name for action in bpy.data.actions}
    missing = sorted(required - available)
    if missing:
        fail(errors, "Missing required animation Actions: " + ", ".join(missing))

    mesh_objects = [obj for obj in bpy.data.objects if obj.type == "MESH"]
    if not mesh_objects:
        fail(errors, "No character render meshes found.")
    else:
        bpy.context.view_layer.update()
        bounds = [
            obj.matrix_world @ corner
            for obj in mesh_objects
            for corner in obj.bound_box
        ]
        height = max(v.z for v in bounds) - min(v.z for v in bounds)
        if not 1.5 <= height <= 2.1:
            fail(errors, f"Character world-space height is {height:.2f}m; expected approximately 1.5–2.1m.")


def main() -> int:
    args = arguments()
    errors: list[str] = []
    print(f"Fallen City 2 asset validation: {args.kind}")
    if args.kind == "environment":
        check_environment(errors)
    else:
        check_character(errors)
    if errors:
        print(f"\nVALIDATION FAILED: {len(errors)} issue(s)")
        return 1
    print("\nSTRUCTURAL VALIDATION PASSED. Visual review, GLB export/import, and browser QA are still required.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())