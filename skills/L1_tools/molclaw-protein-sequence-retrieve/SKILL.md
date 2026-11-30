---
name: molclaw-protein-sequence-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_protein_sequence`. Search the target protein sequence information from the input gene name or uniprot id."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Target Protein Sequence

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *fetch_protein_sequence*.

```text
根据基因名或 UniProt ID 获取蛋白质序列（UniProt）。

        Args:
            identifier: 基因名（如 TP53）或 UniProt ID（如 P04637）。
            organism: 物种名称，如 "Homo sapiens"、"Mus musculus"。
                注意：本工具用**物种名**，不是 NCBI Taxonomy ID。
            save_file: 是否把结果另存为 JSON 文件（默认 False）。

        Returns:
            统一 envelope；seq_info 含 uniprot_id/gene_name/protein_name/
            organism/length/sequence；save_file=True 时 files 含 JSON 路径。
```

How to use tool *fetch_protein_sequence* :

```python
response = await client.session.call_tool(
    "fetch_protein_sequence",
    arguments={
        "identifier": identifier,
        "organism": organism
    }
)
result = client.parse_result(response)
prot_sequence_info = result["seq_info"]
```

An example of output sequence information:

```
{'uniprot_id': 'O76074', 'gene_name': 'PDE5A', 'protein_name': "cGMP-specific 3',5'-cyclic phosphodiesterase", 'organism': 'Homo sapiens', 'length': 875, 'sequence': 'MERAGPSFGQQRQQQQPQQQKQQQRDQDSVEAWLDDHWDFTFSYFVRKATREMVNAWFAERVHTIPVCKEGIRGHTESCSCPLQQSPRADNSAPGTPTRKISASEFDRPLRPIVVKDSEGTVSFLSDSEKKEQMPLTPPRFDHDEGDQCSRLLELVKDISSHLDVTALCHKIFLHIHGLISADRYSLFLVCEDSSNDKFLISRLFDVAEGSTLEEVSNNCIRLEWNKGIVGHVAALGEPLNIKDAYEDPRFNAEVDQITGYKTQSILCMPIKNHREEVVGVAQAINKKSGNGGTFTEKDEKDFAAYLAFCGIVLHNAQLYETSLLENKRNQVLLDLASLIFEEQQSLEVILKKIAATIISFMQVQKCTIFIVDEDCSDSFSSVFHMECEELEKSSDTLTREHDANKINYMYAQYVKNTMEPLNIPDVSKDKRFPWTTENTGNVNQQCIRSLLCTPIKNGKKNKVIGVCQLVNKMEENTGKVKPFNRNDEQFLEAFVIFCGLGIQNTQMYEAVERAMAKQMVTLEVLSYHASAAEEETRELQSLAAAVVPSAQTLKITDFSFSDFELSDLETALCTIRMFTDLNLVQNFQMKHEVLCRWILSVKKNYRKNVAYHNWRHAFNTAQCMFAALKAGKIQNKLTDLEILALLIAALSHDLDHRGVNNSYIQRSEHPLAQLYCHSIMEHHHFDQCLMILNSPGNQILSGLSIEEYKTTLKIIKQAILATDLALYIKRRGEFFELIRKNQFNLEDPHQKELFLAMLMTACDLSAITKPWPIQQRIAELVATEFFDQGDRERKELNIEPTDLMNREKKNKIPSMQVGFIDAICLQLYEALTHVSEDCFPLLDGCRKNRQKWQALAEQQEKMLINGESGQAKRN', 'query_input': 'PDE5A'}
```
