---
name: molclaw-fpocket-toolkit-base
description: Detect binding pockets with detect_pockets_fpocket and return parsed pocket descriptors and run artifacts.
license: MIT license
metadata:
    skill-author: PJLab
---

# detect_pockets_fpocket Pocket Detection

Note: 
- Local files are not directly accessible by the server. Please upload them to the server using `molclaw-file-transfer` before execution. 
- For PDB file inputs, it is recommended to preprocess them using `molclaw-pdbfixer` before execution.
- Please refer to skill `molclaw-scp-server` to complete tool invocation.

## Usage

### 1. Pocket Detection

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
        "pdb_file": "/path/to/input.pdb",
        "top_n": 0,
        "min_druggability": None,

    }
)
result = client.parse_result(response)
pockets = result.get("pockets")

```

#### Example parameter sets

```python
# 1) Main mode: analyze full structure and return all pockets (README example)
{
    "pdb_file": "/path/to/input.pdb",
    "top_n": 0,
    "min_druggability": None,

}

# 2) Variant mode: return top 3 pockets above a druggability threshold
{
    "pdb_file": "/path/to/input.pdb",
    "top_n": 3,
    "min_druggability": 0.5,

}
```

## Related service tools

- `mcp__molclaw-scp__run_dpocket` — 批量提取口袋描述符（dpocket）。

- `mcp__molclaw-scp__run_tpocket` — 口袋打分函数评估（tpocket）。

- `mcp__molclaw-scp__run_mdpocket` — MD 轨迹口袋检测/表征（mdpocket）。
