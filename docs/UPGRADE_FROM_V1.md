# Upgrade an existing Harmony Atlas repository

Keep the ZIP outside the repository or upload it into the repository root temporarily.

```bash
mkdir -p /tmp/harmony-atlas-v2
unzip harmony-atlas-studio-v2.zip -d /tmp/harmony-atlas-v2
cp -a /tmp/harmony-atlas-v2/harmony-atlas-studio/. .
rm -rf /tmp/harmony-atlas-v2
rm -f harmony-atlas-studio-v2.zip
npm install
npm run typecheck
npm run test
npm run build
```

Commit and push:

```bash
git add .
git commit -m "Upgrade Harmony Atlas Studio to advanced harmony universe v2"
git push -u origin main
```

When Git reports that Git LFS hooks exist but `git-lfs` is missing:

```bash
sudo apt-get update
sudo apt-get install -y git-lfs
git lfs install --local
git push -u origin main
```

The project itself does not require large binary assets; the LFS message comes from repository hook configuration.
