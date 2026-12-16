# Gear Sync Mobile

## Projeto

- Aplicação React 19 com Vite, TanStack Start/Router, TypeScript strict e Tailwind CSS v4.
- O frontend usa o alias `@/*` para `src/*`; preserve esse padrão nos imports.
- O backend e a persistência usam Supabase. Regras de acesso devem ser aplicadas no banco com RLS, não apenas ocultadas na interface.

## Comandos

```bash
bun install
bun run dev
bun run build
bun run build:dev
bun run lint
bun run format
```

Não há script de testes automatizados no `package.json`; para mudanças de comportamento, valide também os fluxos afetados manualmente e as policies no Supabase.

## Rotas

- Cada arquivo `.tsx` em `src/routes/` é uma rota TanStack file-based. Consulte [src/routes/README.md](src/routes/README.md) antes de criar ou mover rotas.
- Use `src/routes/__root.tsx` como shell raiz e preserve o `<Outlet />`.
- `src/routeTree.gen.ts` é gerado automaticamente; nunca edite esse arquivo manualmente.

## Supabase e segurança

- O cliente do navegador usa `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Middleware e código server-side usam `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`; nunca exponha chaves secretas em código cliente.
- Mantenha tipos do banco e arquivos marcados como gerados sincronizados com o schema; prefira migrations em `supabase/migrations/` para alterações de banco.
- Ao alterar autenticação, permissões ou dados sensíveis, verifique as policies RLS e os cenários documentados em [src/lib/security-checklist.ts](src/lib/security-checklist.ts).

## Convenções de implementação
- Invoice text display and editing share a fallback helper and preserve each original field on save to avoid losing legacy observations.
- Tire assembly uses a shared layout partition: preserve legacy/duplicate positions as individually selectable pending tires and count all linked tires for capacity, so layout changes never hide records or allow extra mounting.
- Implement hour-meter editability mirrors the existing database role permissions through a shared helper; operators remain restricted to the main hour meter.
- Invoice server searches combine the original accented text pattern with a word-preserving normalized prefix pattern before pagination, so description searches and equipment searches both retain matching rows.
- Equipment invoice costs use admin-scoped RLS reads, canonical invoice amounts and exact legacy prefix matching only when no equipment FK exists; paginate to avoid truncated totals.
- Quotation manual entry keeps editable local drafts and inserts the validated batch in one request; single-item edits remain separate to preserve existing offers.
- Operator hourmeter changes are audited atomically by a database trigger into immutable snapshot rows with admin-only SELECT; both editing screens share the operator location request helper so history and location cannot diverge.
- Operator hourmeter saves require a fresh location request before optimistic updates; a database trigger rejects missing location metadata so both editing paths enforce the requirement.
- Fleet filtered reports receive the same filtered equipment array as the visible list, so CL, search and overdue filters cannot diverge between screen and print.
- Filter/oil reports and quotation previews share one equipment selection intersected with the visible fleet; changing filter scope defaults to all visible equipment to avoid stale cross-CL selections.
- Fleet revision summaries use the shared report helper to group item codes, equipment numbers and quantities consistently.
- Fleet-to-quotation actions consolidate filter codes through the report helper and save to existing quotation tables under existing RLS; the preview and insertion use the same item array to avoid mismatches.
- Maintenance forms and history share scoped print styles and a font/layout-ready print command to keep A4 output consistent without changing saved records.
- Both maintenance editing screens and the Word report mark checklist system blocks through one shared helper, so screen, print and saved report grouping cannot diverge.
- The maintenance history parent renders its list only at the exact list URL and always renders Outlet so nested record and print links display the selected form.
- Maintenance forms share the footer and report generator, persisting supervisor notes in the existing technical-observation field to preserve saved records.
- New maintenance checklists copy equipment filter codes through one shared mapping without modifying existing historical checklists.
- Both measurement layouts use the same scoped print rules and font-ready print command; reset shell spacing and compact table inputs so PDF and paper output share pagination without changing saved measurements.

- Reutilize componentes existentes em `src/components/ui/` e ícones de `lucide-react` antes de criar equivalentes.
- Preserve a separação entre componentes de UI, hooks, integrações Supabase e funções server-side em seus diretórios atuais.
- Mantenha textos voltados ao usuário em português do Brasil e preserve o comportamento responsivo do aplicativo móvel.
- Após mudanças TypeScript/React, rode `bun run lint` e `bun run build`; após mudanças de formatação, rode `bun run format` apenas quando necessário.

## Arquivos de referência

- [package.json](package.json): scripts e dependências.
- [src/router.tsx](src/router.tsx): criação do router e configuração do QueryClient.
- [src/routes/README.md](src/routes/README.md): convenções detalhadas de rotas.
- [src/integrations/supabase/client.ts](src/integrations/supabase/client.ts): cliente Supabase no browser/SSR.
- [vite.config.ts](vite.config.ts): configuração integrada do Vite/TanStack Start.

- Windowed navigation: a root-level JanelasManager intercepts same-origin link clicks and opens them in draggable iframe windows (iframe name gif-janela disables interception inside), so every page works unchanged in multiple windows.

- HP/HI use manual equipment-month tariffs in screen, saves, Excel and costs; new rates start blank and saved rates remain intact.
