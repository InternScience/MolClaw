---
name: molclaw-protein-sequence-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_protein_sequence`. Search the target protein sequence information from the input gene name or uniprot id."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Target Protein Sequence

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `fetch_protein_sequence`

Fetch a protein sequence from UniProt by gene name or UniProt ID.

**Arguments**

- `identifier` — Gene name (e.g. TP53) or UniProt ID (e.g. P04637).
- `organism` — Species name, e.g. "Homo sapiens", "Mus musculus". Note: this tool takes a species NAME, not an NCBI Taxonomy ID.
- `save_file` — Also save the result as a JSON file (default False).

**Returns**

Unified envelope; seq_info contains uniprot_id/gene_name/protein_name/ organism/length/sequence; when save_file=True, files contains the JSON path.

**Example call**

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
