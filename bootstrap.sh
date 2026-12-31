#!/usr/bin/env sh
# Morrigan workspace bootstrap.
# Clones the three product repos (ARTREKHA / ANTEX / GTFO) beside this file so an
# agent can drive the deployment from here. No git submodules: the product repos
# are private, so this keeps the public super-repo clean and its clones always working.
#
# Default remote base is the public GitHub org. Point it at an internal mirror with:
#   MORRIGAN_REMOTE_BASE=https://<your-gitlab-host>/<group> ./bootstrap.sh
set -eu

BASE="${MORRIGAN_REMOTE_BASE:-https://github.com/mbrownnycnyc}"
HERE="$(cd "$(dirname "$0")" && pwd)"

for repo in artrekha antex gtfo; do
  if [ -d "$HERE/$repo/.git" ]; then
    echo "== $repo already present; fast-forward pull =="
    git -C "$HERE/$repo" pull --ff-only || echo "   (could not fast-forward; leaving as-is)"
  else
    echo "== cloning $repo from $BASE =="
    git clone "$BASE/$repo.git" "$HERE/$repo"
  fi
done

echo
echo "Workspace ready:"
echo "  $HERE/{artrekha,antex,gtfo}"
echo "Open your agent with this directory as its working dir and give it this prompt, exactly:"
echo
echo "  invoke morrigan-deployment-operator in this agent, not a subagent"
