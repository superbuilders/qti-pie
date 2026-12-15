# qti-pie (archived)

This was qti-pie, the QTI 3.0.1 library: reading QTI XML, storing QTI packages, grading and rendering them. It has moved
to the `packages/qti-pie` folder of the alpha-holdings/metis repository, as workspace packages under the same
`@qti-pie/*` names:

https://github.com/alpha-holdings/metis/tree/main/packages/qti-pie

This repository is archived and read-only. Its history is kept: check out the commit before this one to see the code
as it was. Every `pin/<sha>` tag stays in place, so a project pinned to one keeps building. Make every change in
alpha-holdings/metis. It had no open pull requests.

## Getting access to alpha-holdings/metis

alpha-holdings is Alpha Engineering's GitHub organization. Nobody has access by default: you get it by joining the
organization on a team that has the repository. Only an organization owner can add you. Ask one of these two in the
Alpha Slack:

- Paulo Faria (`@paulo`)
- Donald Geddes (`@Donald`)

Send them your GitHub username and say you need alpha-holdings/metis: read access is enough to read the code, and say
so if you also need to change it. They invite you to the organization on the right team. Accept the invitation at
https://github.com/orgs/alpha-holdings/invitation (GitHub's email does not always arrive) and turn on two-factor
authentication on your GitHub account, without which you can open nothing in the organization.

## Using qti-pie

qti-pie has no deploy of its own. Inside metis, depend on the `@qti-pie/*` workspace packages. Outside metis, pin a
`pin/<sha>` tag of this repository; new versions are made only in metis.
