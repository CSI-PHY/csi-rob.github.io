# CSI Robot Research Workspace

## Public Jev data (2026-12-08)

[Download guide](https://csi-phy.github.io/csi-rob.github.io/jev-dataset.html) ·
[Hugging Face: yuzhench/jev](https://huggingface.co/datasets/yuzhench/jev).
The prepared snapshot contains 325 completed episodes (294 successful, 31 failed)
and 2,956 validated ordinary-action SFT samples. See the guide for upload status.
Files are organized by suite,
task, simulator seed, initial-layout index and attempt. The guide is accessible
without the workspace password and linked from both sign-in and the sidebar.
The encrypted vault and historical-video withdrawal remain unchanged.

A password-encrypted research task board based on the CSI World workspace. Eight stages cover benchmark selection, model baselines, three harness toy experiments, optional PEAR LoRA training, held-out evaluation, and reporting. Since 2026-11-23 a proof of concept comes first in the sidebar: a plan page ("详细计划") and six steps with 19 tasks (PEAR and Opus native baselines, a harness written by the large model, harness iteration for PEAR on 3 tasks, then 10 tasks). The plan page lists, for every point of the plan, the tasks that carry it out, and each task links back to its point. Results are listed under their step: each episode has a video (an encrypted attachment in the vault) and a step-by-step record of every model call (input text and frames, reasoning, answer, action, execution) kept in an encrypted file of its own under `data/episodes/`, fetched and decrypted when the episode is opened. Since 2026-11-24 the plan page opens with one table of results over the ten LIBERO-Long tasks, a page "Harness 说明" describes the function library, its versions, how it is improved and the record of each improvement round, each step's episodes are folded into one list, and an episode's video is an encrypted file of its own under `data/videos/`, fetched when asked for (the vault itself no longer holds videos). The site's content is generated from the result files by `poc/site_tools/publish.py` of the project. Since 2026-11-25 the sidebar opens with "Research Proposal": the two-page proposal as a PDF, kept as an encrypted file under `data/files/`, decrypted and shown in the page when opened, with buttons to open it in a tab or download it. The original eight stages follow unchanged, folded under "完整计划". The vault contains 76 actionable tasks (19 proof-of-concept, 57 original), each with a completion criterion. All experimental tasks start uncompleted; there are no fabricated performance results.


## Current code and operating guide (2026-11-28)

The encrypted workspace now includes **代码、下载与运行**, the current **Harness 说明**, and an updated **系统总图**. The code page links to the exact source snapshot, the downloadable source archive, architecture, environment prerequisites and one common task runner for LIBERO, DexJoCo and RoboDojo. Existing stage checks, notes and attachments are preserved.

Source: [CSI-PHY/CSI-ROBOT, unified-harness branch](https://github.com/CSI-PHY/CSI-ROBOT/tree/unified-harness). This is a private team code branch; GitHub repository access is separate from the website password. The existing `OCT26-Kai` branch remains a separate baseline implementation and is not overwritten. Download and execution details are in that branch's README and `docs/RUNNING.md`.

The site is a publication snapshot, not a live view of the AGX worker. Use the dated status inside the workspace; historical experiment tables do not establish the latest candidate's performance.

## Open and collaborate

Serve the repository root through HTTPS or localhost. Enter the separately supplied workspace password. Task checks, notes, stage ownership, dates, benchmark records, feedback and attachments are saved to encrypted browser-local IndexedDB. To share edits, use a fine-grained GitHub token scoped to this repository with Contents read/write permission: open collaboration settings, apply the token, fetch shared progress, then edit and publish. Tokens stay in page memory. The access password is not a GitHub account credential.

Unsaved-to-GitHub edits are local to that browser. Publishing checks the remote file SHA and stops on concurrent changes, exporting a backup instead of overwriting. Export encrypted backups regularly. All password holders have the same editing role.

## Encryption and files

Research content and attachments in `data/vault.json` are AES-256-GCM encrypted with PBKDF2-SHA256 (310,000 iterations, fresh random salt and IV). Source code contains no plaintext password or embedded GitHub credentials. Ticking "在这台设备上免密码登录" at sign-in keeps the derived, non-extractable AES key (never the password) in that browser's IndexedDB so the workspace opens without the password there; "锁定工作区" removes it, and anyone who can use that browser profile can open the workspace while it is set. Password strength determines offline resistance; this is an encrypted static workspace, not server authentication. Never paste API keys into notes. Single attachments are limited to 15 MB and the total to 35 MB; use links for large videos.

## Host

GitHub Pages can serve `main` from `/`. The website repository is public and its research payload remains encrypted. The linked source branch is private. Publishing the website does not require making the source repository public. To preview locally, run `python3 -m http.server 8000` in this directory.

## Historical proposal terminology

The following terms belong to the earlier research proposal, not the current common flywheel. Current operation uses one shared harness/library and a fixed AGX evolution process maintained through the laptop interface.

Ld is the offline closed-model harness designer; Le is a closed runtime executor/checker. C-student uses a frozen PEAR checkpoint and a PEAR-specific harness with no closed runtime model. Toy D is optional LoRA on the same PEAR-27B, evaluated with a fixed harness and a matched ordinary-SFT control. Proposed episode counts are pilot budgets, not completed runs or a statistical power guarantee. Separate model pretraining exposure from this project's dev/validation/test split. All search, repeated incumbent runs, validation, collection, training and test costs must be accounted for.

Paper citation/star figures are a dated 2026-11-23 snapshot, not live counters. The encryption password must be provided separately. Changing it requires re-encrypting the vault and migrating backups.

## Publication status — 2026-12-01

Historical videos were withdrawn because the old harness used simulator-only information. Retained records and scores are historical audit material, not sensor-only evidence. `publication.json` pauses legacy publishers; `publication.js` blocks video playback and removes stale video attachments/references from browser vaults. Do not remove this pause without a provenance review. Current harness baseline: 6.1.0. The SAM 3.1 position ablation at f7a9d565 is still partly GT-assisted, not a sensor-only release.

The 308 encrypted video payloads formerly in data/videos, data/runs and data/replay_videos were backed up outside the published tree before removal. Git history has not been rewritten. Calls, keyframes, comments and research notes remain for diagnosis.

## Benchmark task plan (2026-12-31)

The visible sidebar entry **任务与 Train / Test** opens the [five-benchmark task plan](https://csi-phy.github.io/csi-rob.github.io/#paper/benchmark_tasks). It lists task IDs, descriptions, hardware, project splits, exposure notes and JSON/CSV downloads. LIBERO retains its historical 10/30 split with development exposure disclosed; RoboDojo retains 19/18 (five extra tasks excluded); DexJoCo 1 uses 6/5 with single-arm and bimanual tasks on both sides; RoboCasa uses the selected mobile 12/12; HandsOn uses the selected 4/4. This is a planning document, not an experiment run or a claim of previously unseen test tasks. Existing results, examples, notes and video-withdrawal flags are preserved.
