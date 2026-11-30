---
name: molclaw-fpocket
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__detect_pockets_fpocket`. Use fpocket to detect binding pockets and output their detailed properties for the input protein. This offers a more concise approach to pocket identification."
license: MIT license
metadata:
    skill-author: PJLab
---

# Pocket Detection

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *detect_pockets_fpocket*.

```text
用 fpocket 检测蛋白质口袋，并计算对接盒子参数。

        输入会先复制到隔离临时目录运行，不会在输入文件旁留下 `_out` 目录。
        keep_output=True 时把完整结果复制到 workspace/fpocket。

        Args:
            pdb_file: 输入 PDB/CIF 路径。
            top_n: 只返回评分最高的前 N 个口袋（0=全部）。
            min_score: 最低 fpocket Score 过滤。
            min_druggability: 最低 Druggability Score 过滤。
            calc_box: 是否根据口袋原子计算对接盒子 center/size。
            parse_vert: 是否解析 alpha sphere 的 pqr 文件。
            keep_output: 是否保留 fpocket 原始输出目录。
            output_dir: keep_output 时的目标目录；相对路径放到 workspace 下。
            fpocket_args: 额外 fpocket 命令行参数（如 ["-m","3.0","-i","10"]）。
            timeout: 子进程超时秒数，默认 MOLCLAW_FPOCKET_TIMEOUT=600。
            overwrite: output_dir 非空时是否允许覆盖写入。

        Returns:
            统一 envelope；pockets 每项含 score、druggability_score、volume、
            center_x/y/z、size_x/y/z、residues 等；output_files 为原始输出。
```

How to use tool *detect_pockets_fpocket* :

```python
response = await client.session.call_tool(
    "detect_pockets_fpocket",
    arguments={
        "pdb_file": pdb_file,
        "top_n": top_n
    }
)
result = client.parse_result(response)
pred_pockets = result["pockets"]
```

Here is an example of a pocket from *pred_pockets*:

```tex
{
  "score": 0.377,
  "druggability_score": 0.058,
  "nb_alpha_spheres": 64,
  "total_sasa": 180.518,
  "polar_sasa": 91.153,
  "apolar_sasa": 89.364,
  "volume": 4.067,
  "mean_local_hyd_density": 14.167,
  "mean_alpha_sphere_radius": 3.909,
  "mean_asph_solvent_access": 0.598,
  "apolar_asph_proportion": 0.375,
  "hydrophobicity_score": 4.8,
  "polarity_score": 10.0,
  "charge_score": 1.0,
  "prop_polar_atoms": 40.816,
  "alpha_sphere_density": 7.167,
  "cent_mass_asph_max_dist": 22.004,
  "flexibility": 0.0,
  "pocket_id": 1,
  "center_x": 2.1842,
  "center_y": -59.6956,
  "center_z": -4.6317,
  "size_x": 20.0535,
  "size_y": 30.6513,
  "size_z": 22.1714,
  "n_pocket_atoms": 49,
  "chains": [
    "A"
  ],
  "n_residues": 15,
  "residues": [
    "ALA177:A",
    "ARG173:A",
    "ASN139:A",
    "ASN183:A",
    "GLN176:A",
    "GLN179:A",
    "GLU187:A",
    "ILE37:A",
    "LEU172:A",
    "LYS182:A",
    "PRO34:A",
    "PRO38:A",
    "SER41:A",
    "THR186:A",
    "TYR169:A"
  ]
}
```



After detecting the pockets, please comprehensively evaluate their various properties to **select the optimal binding site** for small-molecule ligands.



**Note**: The input protein structure file should be repaired before running fpocket.
