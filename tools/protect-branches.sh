#!/bin/bash
# Sets the rules for main and dev on GitHub. Run it once, after the repository is public, signed in to gh
# as its owner. Running it again updates the same rules.
#
#   Nobody, the owner included, can delete main or dev or rewrite their history.
#   Everyone but the owner needs a pull request whose tests pass and whose comments are resolved.
set -euo pipefail
repo=${1:-vaibhavshn/keymonk}
branches='"conditions": { "ref_name": { "include": ["refs/heads/main", "refs/heads/dev"], "exclude": [] } }'

put() { # name, then the ruleset on stdin
  local id
  id=$(gh api "repos/$repo/rulesets" --jq ".[] | select(.name == \"$1\") | .id")
  if [[ -n "$id" ]]; then gh api -X PUT "repos/$repo/rulesets/$id" --input - --jq '"Updated: " + .name'
  else gh api -X POST "repos/$repo/rulesets" --input - --jq '"Added: " + .name'; fi
}

put "Keep main and dev" <<EOF
{ "name": "Keep main and dev", "target": "branch", "enforcement": "active", $branches,
  "rules": [{ "type": "deletion" }, { "type": "non_fast_forward" }] }
EOF

# Role 5 is the repository's admin. 15368 is GitHub Actions, so no other app can report the tests as passed.
put "Changes come through pull requests" <<EOF
{ "name": "Changes come through pull requests", "target": "branch", "enforcement": "active", $branches,
  "bypass_actors": [{ "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "always" }],
  "rules": [
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0, "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false, "require_last_push_approval": false,
        "required_review_thread_resolution": true } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "Tests", "integration_id": 15368 }] } }
  ] }
EOF

gh api -X PUT "repos/$repo/private-vulnerability-reporting" --silent
echo "On: private security reports"
