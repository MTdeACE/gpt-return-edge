# Publish to GitHub (Windows)

Prerequisites: Git and GitHub CLI (`gh`); configure Git author name and email if needed. Install GitHub CLI with `winget install --id GitHub.cli -e` and reopen PowerShell. Extract this complete project package before running the script.

Open PowerShell in the extracted `gpt-return-edge` directory:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\publish.ps1 -Public
```

Omit `-Public` to create a private repository. The script authenticates via GitHub CLI if necessary, checks the account is MTdeACE, creates a new repository, commits and pushes the source and documentation, then creates the v3.1.0 release with the original extension ZIP. It refuses to overwrite an existing repository or Git worktree. A failure after repository creation may require manually resuming the remaining steps; the script is not intended to be rerun over an existing repository.

If you prefer manual publication, create an empty `gpt-return-edge` repository at https://github.com/new, upload the source and documentation, and create a release tagged `v3.1.0` with `dist/GPT-Return-Edge-v3.1.0.zip` attached. The `dist/` folder is ignored by Git because the ZIP is intended as a Release asset.
