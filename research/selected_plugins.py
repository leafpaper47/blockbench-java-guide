import json
d=json.load(open("research/plugins.json",encoding="utf-8"))
ids=["plaster","optimize","double_sided_cubes","palette_swap","colour_gradient_generator","brush_tuna","clone_brush","creative_mode","smudge_brush","uv_locker","free_rotation","animated_java","animator","display_anim_preview","two_bone_ik","easing_peasy","bakery","animated_reference_models","resource_pack_utilities","resourcepack_packager","asset_browser","backup_viewer","scene_recorder","preview_scene_customiser","cameras","geckolib","cem_template_loader","tint_preview","voxel_shape_generator","voxel_shape_fabric_generator","datagen_export","code_view","mesh_to_cube_converter","texture_stitcher","quick_box_uv_layout","outline_creator","minecraft_title_generator","repeating_textures","export_to_blender"]
for k in ids:
 v=d[k]
 print(f'{k} | {v.get("title")} | {v.get("author")} | v{v.get("version")} | min {v.get("min_version","?")} | {v.get("variant","?")} | {v.get("creation_date","")} | {v.get("tags",[])} | {v.get("repository",v.get("website",""))}')
 print("   ",v.get("description"))