# Serverpod integration checklist

This project has not been connected to or deployed on your Serverpod project. Use this checklist only after inspecting your repository.

- [ ] Confirm the exact Serverpod version and current project layout.
- [ ] Confirm whether a `web/` directory or static asset route already exists.
- [ ] Keep this Vite project in a separate `zenstellar_web/` folder.
- [ ] Run `npm install`.
- [ ] Run `npm run build` and verify `dist/`.
- [ ] Identify the official static asset / SPA hosting method for the installed Serverpod version.
- [ ] Copy `dist/` contents to the configured web asset directory (not over backend source).
- [ ] Add SPA fallback routing while preserving existing Serverpod API routes.
- [ ] Test page refreshes and client-side navigation.
- [ ] Test all frontend features and external-data failure states.
- [ ] Commit changes to a feature branch first.
- [ ] Merge after review, then deploy the existing Serverpod project.

Do not paste a generic `SpaRoute` snippet without checking the exact installed Serverpod version and existing server.dart.
