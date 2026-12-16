# Orthopaedic Guidelines Hub supervised demonstration

This is an isolated, fixed catalogue edition for supervised QI testing only. It has no authenticated routes, API, database, clinical summaries, tracking, search logs or third-party scripts. External publishers receive requests only when a link is followed. Cloudflare handles incoming web traffic. This edition does not establish clinical suitability, source rights, Trust approval or completeness.

## Rebuild in Node 24

Run from the repository root.

    node demo/build.mjs
    node demo/test.mjs
    node demo/package.mjs
    node demo/verify.mjs

The HTML works locally with JavaScript. Following publisher links needs internet access. The workflow runs the offline browser checks and packages the demonstration only. It has no deployment authority. The Pages project orthoguidelines uses demo/worker.js as its _worker.js entry with an empty asset manifest. Pages does not automatically follow main.

## Review boundaries

The snapshot digest is deliberate. Regenerate only after reconciling the source register and reviewing changes. Document any exception in build.mjs and rerun navigation, source, accessibility and Trust-device checks. Updating the demo never updates the clinical source table. The legacy reader and external links are separate surfaces. Do not promote this demo to an approved release by changing the notice.

CG146 lookup points to NICE NG259. Suppress three GIRFT indexes, the BSCOS members page, two unresolved cauda equina records and two shared NHFD destinations. The patient information collection stays explicitly labelled. This list is not an authoritative editorial hold export. No current-status or treatment claim is made.

## Incident handling

If a patient-safety concern is raised, stop the demo and ask the site maintainer to withdraw access at the Cloudflare project, including preview URLs if required. Flag the document ID and date to the local clinical lead without patient details. Use the Trust reporting route. Do not roll back to a known unsafe record. Rebuild or restore a reviewed safe edition, verify the public host and retained offline copies, and record the decision before re-opening. The original Worker and GitHub Pages are independent and must be checked separately.
