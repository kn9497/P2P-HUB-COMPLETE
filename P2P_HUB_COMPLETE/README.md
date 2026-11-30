# P2P HUB — Complete Prototype + Desktop Wrapper

P2P HUB is a campus peer-discovery and collaboration prototype. It emphasizes alignment, interests, skills, current work, progress and collaboration preferences—not popularity or status.

## This is a local prototype

**It is not a deployed multi-user service.** Seed peers and request states are demonstration data. Profiles, project posts, connection states and demo messages are stored in this browser/app's local storage and are not sent to other students. No authentication, backend, database, moderation or real network messaging exists yet.

## Browser version

1. Install Node.js LTS (includes npm).
2. Extract the full project folder.
3. Open the extracted `P2P_HUB_COMPLETE` folder in VS Code.
4. Open Terminal in that folder.
5. Run `npm install`.
6. Run `npm run dev`.
7. Open the local URL Vite prints (normally `http://localhost:5173`).

`P2P_HUB_START.bat` does these browser-start steps for Windows.

## Desktop app / EXE build

This project includes an Electron wrapper and Windows portable build target.

On a Windows machine with Node.js LTS and internet access:

1. Double-click `BUILD_WINDOWS_EXE.bat`.
2. Wait for dependencies and the web build to finish.
3. The portable Windows executable is placed in `release`.

Or run:

```powershell
npm install
npm run build
npx electron-builder --win portable --x64
```

The `.exe` is not pre-generated in this archive because this packaging environment could not download/install the Electron build dependencies. The script is included to build it locally; no fake executable is supplied.

## Implemented prototype scope

- Product landing page and vision/pact.
- Dashboard as a launchpad for discovery/projects.
- Peer search across aliases, domains, skills, interests and bio.
- Skill, interest and collaboration availability filters.
- Peer detail modal with skills, interests, current work, progress and needs.
- Local connection request flow: incoming demo request, accept/decline, outgoing requests, cancel and accepted connections.
- Messages are available only after the local connection state is accepted; messages are local-only demo records.
- Project board, progress, skill needs, project detail modal and local collaboration request.
- Create project form.
- Editable profile with skills, interests, focus, progress, collaboration needs and availability.
- Empty states and success feedback.
- Browser local-storage persistence with safe read/write fallback.
- Desktop shell with isolated renderer (context isolation, Node integration disabled, sandbox enabled).

## Intentionally deferred

- Hubs/community spaces (removed from main navigation; previous join-only buttons did not provide meaningful activity).
- Real user accounts, secure authentication, university verification.
- Server/database and cross-device synchronization.
- Real request delivery / mutual connection backend.
- Live chat, moderation, blocking/reporting.
- Notifications, AI matching, psychometric profiles, popularity features.
- PWA and multi-campus federation.

## Included reference materials

- Original product/UX audit directive.
- Architecture SPA reference.
- Original concept note.

See `docs/P2P_HUB_AUDIT_REPORT.md` for the implementation audit, flags, validation and remaining weak spots.
