import { ImagemExpansivel } from "@/components/ImagemExpansivel";
import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { solicitarLocalizacaoHorimetro } from "@/lib/horimetro-localizacao";
import { podeEditarImplemento } from "@/lib/implemento-permissoes";
import { podeEditarContrato } from "@/lib/equipamento-contrato";
import { EquipamentoCustosNotas } from "@/components/EquipamentoCustosNotas";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  Save,
  Trash2,
  ImagePlus,
  Printer,
  Wrench,
  FileText,
  FileIcon,
  Download,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const LIMITES_REVISAO = [250, 500, 750, 1000, 10000];

export const Route = createFileRoute("/_authenticated/equipamentos/$id/")({
  component: EquipamentoDetail,
  head: () => ({
    meta: [
      { title: "Detalhes do Equipamento | Gestão Integrada de Frotas" },
      {
        name: "description",
        content: "Dados do equipamento, manutenção e custos de notas fiscais por período.",
      },
      { property: "og:title", content: "Detalhes do Equipamento | Gestão Integrada de Frotas" },
      {
        property: "og:description",
        content: "Consulte manutenção, anexos e custos do equipamento por período.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

type Equip = {
  id: string;
  item: number | null;
  cl: string | null;
  numero: string;
  cartao_ticket: string | null;
  identificacao: string | null;
  afericao_taco: string | null;
  placa: string | null;
  ano: string | null;
  localizacao: string | null;
  operador_contato: string | null;
  telefone: string | null;
  cnh: string | null;
  data_ultima_revisao: string | null;
  u_revisao: number | null;
  h_revisao: number | null;
  limite_revisao: number;
  data_horimetro_atual: string | null;
  horimetro_atual: number | null;
  proxima_revisao_horimetro: number | null;
  hr_rodado: number | null;
  observacoes: string | null;
  status: string | null;
  modelo: string | null;
  motor_oleo: string | null;
  hidraulico_oleo: string | null;
  transmissao_oleo: string | null;
  eixo_oleo: string | null;
  tandem_oleo: string | null;
  filtro_lub: string | null;
  filtro_diesel_p: string | null;
  filtro_diesel_s: string | null;
  filtro_sep_agua: string | null;
  filtro_ar_ext: string | null;
  filtro_ar_int: string | null;
  filtro_trans: string | null;
  filtro_hidr: string | null;
  filtro_respiro: string | null;
  filtro_ar_cond1: string | null;
  filtro_ar_cond2: string | null;
  cover_storage_path: string | null;
  h_implemento: number | null;
  h_implemento_revisao: number | null;
  proxima_manutencao_implemento: number | null;
  dados_contrato: string | null;
  contrato_inicio: string | null;
  contrato_termino: string | null;
};

const IMPLEMENTOS_COM_HORIMETRO = ["RV-01", "RV-02", "RV-03"];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function EquipamentoDetail() {
  const { id } = Route.useParams();
  const { isAdmin, isOperador, role, userId } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const fileInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const { data: equip, isLoading } = useQuery({
    queryKey: ["equipamento", id, isOperador ? userId : "all"],
    enabled: role !== null,
    queryFn: async () => {
      if (isOperador && userId) {
        const { data: designados, error: designadosError } = await supabase
          .from("operador_equipamentos")
          .select("equipamento_id")
          .eq("user_id", userId)
          .eq("equipamento_id", id);

        if (designadosError) throw designadosError;
        if (!designados || designados.length === 0) {
          throw new Error("Equipamento indisponível para este operador");
        }
      }

      const { data, error } = await supabase
        .from("equipamentos")
        .select(
          isOperador
            ? "id, numero, cl, identificacao, horimetro_atual, h_revisao, limite_revisao, proxima_revisao_horimetro, data_horimetro_atual, cover_storage_path"
            : "*",
        )
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as Equip;
    },
  });

  const { data: fotos } = useQuery({
    queryKey: ["fotos", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("equipamento_fotos")
        .select("id, storage_path, uploaded_by, caption, created_at")
        .eq("equipamento_id", id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return Promise.all(
        (data ?? []).map(async (f) => {
          const { data: signed } = await supabase.storage
            .from("equipamento-fotos")
            .createSignedUrl(f.storage_path, 60 * 60);
          return { ...f, url: signed?.signedUrl ?? "" };
        }),
      );
    },
  });

  const { data: coverUrl } = useQuery({
    queryKey: ["cover", id, equip?.cover_storage_path],
    enabled: !!equip?.cover_storage_path,
    queryFn: async () => {
      const { data } = await supabase.storage
        .from("equipamento-fotos")
        .createSignedUrl(equip!.cover_storage_path!, 60 * 60);
      return data?.signedUrl ?? null;
    },
  });

  const [form, setForm] = useState<Partial<Equip>>({});

  useEffect(() => {
    if (equip) setForm(equip);
  }, [equip]);

  const save = useMutation({
    mutationFn: async (payload: Partial<Equip>) => {
      const allowed = isAdmin
        ? payload
        : isOperador
          ? {
              horimetro_atual: payload.horimetro_atual,
              data_horimetro_atual: payload.data_horimetro_atual,
            }
          : {
              horimetro_atual: payload.horimetro_atual,
              data_horimetro_atual: payload.data_horimetro_atual,
              observacoes: payload.observacoes,
              motor_oleo: payload.motor_oleo,
              hidraulico_oleo: payload.hidraulico_oleo,
              transmissao_oleo: payload.transmissao_oleo,
              eixo_oleo: payload.eixo_oleo,
              tandem_oleo: payload.tandem_oleo,
              filtro_lub: payload.filtro_lub,
              filtro_diesel_p: payload.filtro_diesel_p,
              filtro_diesel_s: payload.filtro_diesel_s,
              filtro_sep_agua: payload.filtro_sep_agua,
              filtro_ar_ext: payload.filtro_ar_ext,
              filtro_ar_int: payload.filtro_ar_int,
              filtro_trans: payload.filtro_trans,
              filtro_hidr: payload.filtro_hidr,
              filtro_respiro: payload.filtro_respiro,
              filtro_ar_cond1: payload.filtro_ar_cond1,
              filtro_ar_cond2: payload.filtro_ar_cond2,
              h_implemento: payload.h_implemento,
              h_implemento_revisao: payload.h_implemento_revisao,
              proxima_manutencao_implemento: payload.proxima_manutencao_implemento,
            };

      const mudouHorimetro =
        (payload.horimetro_atual !== undefined &&
          payload.horimetro_atual !== equip?.horimetro_atual) ||
        (payload.data_horimetro_atual !== undefined &&
          payload.data_horimetro_atual !== equip?.data_horimetro_atual);
      const localizacao =
        isOperador && mudouHorimetro ? await solicitarLocalizacaoHorimetro(true) : null;
      const comData = mudouHorimetro
        ? {
            ...allowed,
            data_horimetro_atual:
              payload.data_horimetro_atual &&
              payload.data_horimetro_atual !== equip?.data_horimetro_atual
                ? payload.data_horimetro_atual
                : new Date().toLocaleDateString("en-CA"),
            horimetro_atualizado_em: new Date().toISOString(),
            horimetro_endereco: localizacao?.endereco ?? null,
            updated_by: userId,
          }
        : allowed;
      const { error } = await supabase.from("equipamentos").update(comData).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Alterações salvas");
      qc.invalidateQueries({ queryKey: ["equipamento", id] });
      qc.invalidateQueries({ queryKey: ["equipamentos"] });
      qc.invalidateQueries({ queryKey: ["notificacoes"] });
      qc.invalidateQueries({ queryKey: ["horimetro-historico"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async () => {
      // remove vínculos que impedem a exclusão
      await supabase.from("cotacoes").update({ equipamento_id: null }).eq("equipamento_id", id);
      await supabase
        .from("notas_fiscais")
        .update({ equipamento_id: null })
        .eq("equipamento_id", id);

      const { data, error } = await supabase
        .from("equipamentos")
        .delete()
        .eq("id", id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0)
        throw new Error(
          "Não foi possível excluir. Apenas administradores podem remover equipamentos.",
        );
    },
    onSuccess: async () => {
      toast.success("Equipamento excluído");
      qc.removeQueries({ queryKey: ["equipamento", id] });
      await qc.invalidateQueries({ queryKey: ["equipamentos"] });
      await qc.refetchQueries({ queryKey: ["equipamentos"] });
      navigate({ to: "/equipamentos", replace: true });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function handleUpload(files: FileList | null) {
    if (!files?.length || !userId) return;
    const file = files[0];
    const caption = window.prompt("Observação da foto (opcional):", "") ?? "";
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${id}/${crypto.randomUUID()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("equipamento-fotos")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upErr) return toast.error(upErr.message);

    const { error: insErr } = await supabase.from("equipamento_fotos").insert({
      equipamento_id: id,
      storage_path: path,
      uploaded_by: userId,
      caption: caption || null,
    });

    if (insErr) return toast.error(insErr.message);

    toast.success("Foto enviada");
    qc.invalidateQueries({ queryKey: ["fotos", id] });
  }

  async function deletePhoto(photoId: string, path: string, uploadedBy: string | null) {
    if (!isAdmin && uploadedBy !== userId) {
      return toast.error("Você só pode excluir suas próprias fotos");
    }

    await supabase.storage.from("equipamento-fotos").remove([path]);
    const { error } = await supabase.from("equipamento_fotos").delete().eq("id", photoId);

    if (error) return toast.error(error.message);

    toast.success("Foto removida");
    qc.invalidateQueries({ queryKey: ["fotos", id] });
  }

  async function handleCoverUpload(files: FileList | null) {
    if (!files?.length || !isAdmin) return;
    const file = files[0];
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${id}/cover-${crypto.randomUUID()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("equipamento-fotos")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upErr) return toast.error(upErr.message);

    if (equip?.cover_storage_path) {
      await supabase.storage.from("equipamento-fotos").remove([equip.cover_storage_path]);
    }

    const { error } = await supabase
      .from("equipamentos")
      .update({ cover_storage_path: path })
      .eq("id", id);

    if (error) return toast.error(error.message);

    toast.success("Imagem principal atualizada");
    qc.invalidateQueries({ queryKey: ["equipamento", id] });
    qc.invalidateQueries({ queryKey: ["equipamentos"] });
    qc.invalidateQueries({ queryKey: ["cover", id] });
  }

  async function removeCover() {
    if (!isAdmin || !equip?.cover_storage_path) return;

    await supabase.storage.from("equipamento-fotos").remove([equip.cover_storage_path]);
    const { error } = await supabase
      .from("equipamentos")
      .update({ cover_storage_path: null })
      .eq("id", id);

    if (error) return toast.error(error.message);

    toast.success("Imagem principal removida");
    qc.invalidateQueries({ queryKey: ["equipamento", id] });
    qc.invalidateQueries({ queryKey: ["equipamentos"] });
  }

  if (isLoading || !equip) {
    return <div className="p-6 text-center text-muted-foreground">Carregando...</div>;
  }

  const ro = !isAdmin;
  const contratoReadOnly = !podeEditarContrato(role);
  const hrRodadoCalc =
    form.horimetro_atual != null && form.h_revisao != null
      ? Math.max(0, Number(form.horimetro_atual) - Number(form.h_revisao))
      : null;
  const limite = Number(form.limite_revisao ?? 500);
  const overdue = hrRodadoCalc != null && hrRodadoCalc > limite;
  const pctLimite = hrRodadoCalc != null && limite > 0 ? (hrRodadoCalc / limite) * 100 : 0;
  const temImplemento = IMPLEMENTOS_COM_HORIMETRO.includes((equip.numero ?? "").toUpperCase());
  const rodadoImplemento =
    form.h_implemento != null && form.h_implemento_revisao != null
      ? Math.max(0, Number(form.h_implemento) - Number(form.h_implemento_revisao))
      : null;
  const manutencaoImplementoVencida =
    form.h_implemento != null &&
    form.proxima_manutencao_implemento != null &&
    Number(form.h_implemento) >= Number(form.proxima_manutencao_implemento);

  return (
    <div className="px-3 py-3 md:px-6 md:py-6 max-w-md md:max-w-5xl mx-auto w-full space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Link
          to="/equipamentos"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        {!isOperador && (
          <div className="flex items-center gap-3">
            <Link
              to="/equipamentos/$id/historico"
              params={{ id }}
              className="inline-flex items-center gap-1 text-xs text-primary font-medium"
            >
              <FileText className="w-3.5 h-3.5" /> Histórico
            </Link>
            <Link
              to="/equipamentos/$id/manutencao"
              params={{ id }}
              search={{ horimetro: undefined, tipoRevisao: undefined }}
              className="inline-flex items-center gap-1 text-xs text-primary font-medium"
            >
              <Wrench className="w-3.5 h-3.5" /> Plano
            </Link>
          </div>
        )}
      </div>

      <Card className={`p-4 ${overdue ? "border-destructive ring-1 ring-destructive/40" : ""}`}>
        {coverUrl && (
          <div className="relative mb-3 rounded-md overflow-hidden border border-border bg-muted">
            <img src={coverUrl} alt="" className="w-full h-40 object-cover" />
            {isAdmin && (
              <button
                type="button"
                onClick={removeCover}
                className="absolute top-2 right-2 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors rounded-full p-1.5 shadow"
                title="Remover imagem"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {isAdmin && (
          <div className="mb-3">
            <input
              ref={coverInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleCoverUpload(e.target.files);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => coverInput.current?.click()}
            >
              <ImagePlus className="w-4 h-4 mr-1.5" />
              {coverUrl ? "Trocar imagem principal" : "Adicionar imagem principal"}
            </Button>
          </div>
        )}
        <div className="flex items-start justify-between gap-2 mb-1 flex-wrap">
          <h2 className="text-xl font-bold text-primary">{equip.numero}</h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {equip.cl && <Badge variant="secondary">CL {equip.cl}</Badge>}
            {overdue && (
              <Badge variant="destructive" className="blink-overdue">
                Revisão vencida
              </Badge>
            )}
          </div>
        </div>
        {equip.identificacao && (
          <p className="text-xs text-muted-foreground">{equip.identificacao}</p>
        )}
        {hrRodadoCalc != null && (
          <p
            className={`text-xs mt-2 ${
              overdue ? "text-destructive font-semibold blink-overdue" : "text-muted-foreground"
            }`}
          >
            Hr rodado: <span className="tabular-nums">{hrRodadoCalc}h</span>
            <span className="opacity-70">
              {" "}
              (atual {form.horimetro_atual} − últ. revisão {form.h_revisao})
            </span>
          </p>
        )}
      </Card>

      <Card className="p-4 space-y-3 border-amber-500/30">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Atualização do colaborador
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Horímetro atual">
            <Input
              type="number"
              inputMode="decimal"
              value={form.horimetro_atual ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  horimetro_atual: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </Field>
          <Field label="Data">
            <Input
              type="date"
              value={form.data_horimetro_atual ?? ""}
              onChange={(e) => setForm({ ...form, data_horimetro_atual: e.target.value || null })}
            />
          </Field>
        </div>

        <Field label="Observações">
          <Textarea
            rows={3}
            value={form.observacoes ?? ""}
            onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
          />
        </Field>

        <Button
          type="button"
          variant="default"
          onClick={() => {
            const horimetroAtual = equip?.horimetro_atual ?? null;
            const novoHorimetro = form.horimetro_atual ?? null;
            if (
              horimetroAtual !== novoHorimetro &&
              !window.confirm(
                `Deseja confirmar a alteração do horímetro do equipamento ${equip?.numero ?? ""} para ${novoHorimetro ?? "—"}h?`,
              )
            ) {
              return;
            }
            save.mutate(form);
          }}
          disabled={save.isPending}
          className="w-full h-11"
        >
          <Save className="w-4 h-4 mr-2" /> {save.isPending ? "Salvando..." : "Salvar"}
        </Button>
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Fotos e relatórios ({fotos?.length ?? 0})</h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileInput.current?.click()}
          >
            <Camera className="w-4 h-4 mr-1.5" /> Adicionar
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              handleUpload(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        {!fotos || fotos.length === 0 ? (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="w-full border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center gap-2 text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            <ImagePlus className="w-8 h-8" />
            <span className="text-xs">Toque para adicionar a primeira foto</span>
          </button>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {fotos.map((f) => {
              const ext = (f.storage_path.split(".").pop() || "").toLowerCase();
              const isImage = ["jpg", "jpeg", "png", "gif", "webp", "heic", "bmp"].includes(ext);
              return (
                <div
                  key={f.id}
                  className="relative rounded-md overflow-hidden bg-muted border border-border"
                >
                  <div className="aspect-square">
                    {isImage ? (
                      <ImagemExpansivel src={f.url} alt={f.caption ?? ""} className="w-full h-full object-cover" />
                    ) : (
                      <a
                        href={f.url || undefined}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Abrir ${f.caption || `arquivo ${ext}`}`}
                        onClick={(event) => {
                          if (!f.url) {
                            event.preventDefault();
                            toast.error("Não foi possível gerar o link do arquivo");
                          }
                        }}
                        className="w-full h-full flex flex-col items-center justify-center gap-1 p-2 text-center hover:bg-muted/70"
                      >
                        <FileIcon className="w-8 h-8 text-primary" />
                        <span className="text-[10px] uppercase font-semibold">
                          {ext || "arquivo"}
                        </span>
                        <Download className="w-3 h-3 text-muted-foreground" />
                      </a>
                    )}
                  </div>
                  {(isAdmin || f.uploaded_by === userId) && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          type="button"
                          className="absolute top-1 right-1 bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors rounded-full p-1.5 shadow"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir {isImage ? "foto" : "anexo"}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => deletePhoto(f.id, f.storage_path, f.uploaded_by)}
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                  {f.caption && (
                    <p className="text-[11px] px-2 py-1 bg-card text-foreground border-t border-border line-clamp-2">
                      {f.caption}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card hidden={isOperador} className="p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Dados do equipamento{" "}
          {ro && (
            <span className="text-[11px] font-normal text-muted-foreground">(somente leitura)</span>
          )}
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Nº">
            <Input
              value={form.numero ?? ""}
              onChange={(e) => setForm({ ...form, numero: e.target.value })}
            />
          </Field>
          <Field label="Classe">
            <Input
              value={form.cl ?? ""}
              onChange={(e) => setForm({ ...form, cl: e.target.value })}
            />
          </Field>
          <Field label="Placa">
            <Input
              value={form.placa ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, placa: e.target.value })}
            />
          </Field>
          <Field label="Ano">
            <Input
              value={form.ano ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, ano: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Identificação">
          <Input
            value={form.identificacao ?? ""}
            readOnly={ro}
            onChange={(e) => setForm({ ...form, identificacao: e.target.value })}
          />
        </Field>

        <Field label="Cartão / Ticket">
          <Input
            value={form.cartao_ticket ?? ""}
            readOnly={ro}
            onChange={(e) => setForm({ ...form, cartao_ticket: e.target.value })}
          />
        </Field>

        <Field label="Localização">
          <Input
            value={form.localizacao ?? ""}
            readOnly={ro}
            onChange={(e) => setForm({ ...form, localizacao: e.target.value })}
          />
        </Field>

        <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Contrato
          </h4>
          <Field label="Dados do contrato">
            <Input
              value={form.dados_contrato ?? ""}
              readOnly={contratoReadOnly}
              placeholder="Número, nome ou objeto do contrato"
              onChange={(e) => setForm({ ...form, dados_contrato: e.target.value || null })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Início do contrato">
              <Input
                type="date"
                value={form.contrato_inicio ?? ""}
                readOnly={contratoReadOnly}
                onChange={(e) => setForm({ ...form, contrato_inicio: e.target.value || null })}
              />
            </Field>
            <Field label="Término do contrato">
              <Input
                type="date"
                value={form.contrato_termino ?? ""}
                readOnly={contratoReadOnly}
                onChange={(e) => setForm({ ...form, contrato_termino: e.target.value || null })}
              />
            </Field>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Operador / contato">
            <Input
              value={form.operador_contato ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, operador_contato: e.target.value })}
            />
          </Field>
          <Field label="Telefone">
            <Input
              value={form.telefone ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, telefone: e.target.value })}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="CNH">
            <Input
              value={form.cnh ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, cnh: e.target.value })}
            />
          </Field>
          <Field label="Vencimento da Aferição do Tacógrafo">
            <Input
              value={form.afericao_taco ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, afericao_taco: e.target.value })}
            />
          </Field>
        </div>

        <Card
          className={`p-4 space-y-3 ${
            overdue ? "border-destructive/50 bg-destructive/5" : "border-primary/30"
          }`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${overdue ? "bg-destructive" : "bg-primary"}`}
              />
              Manutenção / Revisão
            </h3>
            {hrRodadoCalc != null &&
              (overdue ? (
                <Badge variant="destructive" className="blink-overdue">
                  Vencida há {hrRodadoCalc - limite}h
                </Badge>
              ) : (
                <Badge variant="secondary">Faltam {limite - hrRodadoCalc}h</Badge>
              ))}
          </div>

          {hrRodadoCalc != null && (
            <div className="rounded-md bg-muted/60 p-3 space-y-1.5">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Horas rodadas desde a últ. revisão
                  </p>
                  <p
                    className={`text-2xl font-bold tabular-nums leading-none ${
                      overdue ? "text-destructive blink-overdue" : ""
                    }`}
                  >
                    {hrRodadoCalc}
                    <span className="text-sm font-normal">h</span>
                  </p>
                </div>
                <p className="text-[11px] text-muted-foreground text-right">
                  Limite:{" "}
                  <span className="font-semibold text-foreground tabular-nums">{limite}h</span>
                </p>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    overdue ? "bg-destructive" : pctLimite >= 80 ? "bg-amber-500" : "bg-primary"
                  }`}
                  style={{ width: `${Math.min(100, pctLimite)}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                {Math.round(pctLimite)}% do limite · atual {form.horimetro_atual} − últ. revisão{" "}
                {form.h_revisao}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
          <Field label="Data últ. revisão">
            <Input
              type="date"
              value={form.data_ultima_revisao ?? ""}
              readOnly={ro}
              onChange={(e) => setForm({ ...form, data_ultima_revisao: e.target.value || null })}
            />
          </Field>
          <Field label="U. revisão">
            <Input
              type="number"
              value={form.u_revisao ?? ""}
              readOnly={ro}
              onChange={(e) =>
                setForm({
                  ...form,
                  u_revisao: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="H. revisão">
            <Input
              type="number"
              value={form.h_revisao ?? ""}
              readOnly={ro}
              onChange={(e) =>
                setForm({
                  ...form,
                  h_revisao: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </Field>
          <Field label="Próx. revisão (h)">
            <Input
              type="number"
              value={form.proxima_revisao_horimetro ?? ""}
              readOnly={ro}
              onChange={(e) =>
                setForm({
                  ...form,
                  proxima_revisao_horimetro: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              value={form.status ?? ""}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              disabled={ro}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Selecione o status</option>
              <option value="Em manutenção">Em manutenção</option>
              <option value="Disponível para venda">Disponível para venda</option>
              <option value="Aguardando peças">Aguardando peças</option>
              <option value="Operacional">Operacional</option>
              <option value="Em trânsito">Em trânsito</option>
            </select>
          </Field>
        </div>

        {temImplemento && (
          <div className="space-y-3 rounded-lg border border-sky-300 bg-sky-50/60 p-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-xs font-bold uppercase tracking-wide text-sky-900">
                Horímetro do implemento
              </h4>
              {manutencaoImplementoVencida && (
                <Badge variant="destructive" className="blink-overdue">
                  Manutenção do implemento vencida
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Horímetro implemento">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={form.h_implemento ?? ""}
                  readOnly={!podeEditarImplemento(role)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      h_implemento: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </Field>
              <Field label="Últ. manutenção (h)">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={form.h_implemento_revisao ?? ""}
                  readOnly={!podeEditarImplemento(role)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      h_implemento_revisao: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </Field>
              <Field label="Próx. manutenção (h)">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={form.proxima_manutencao_implemento ?? ""}
                  readOnly={!podeEditarImplemento(role)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      proxima_manutencao_implemento:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                />
              </Field>
            </div>
            {rodadoImplemento != null && (
              <p
                className={`text-xs ${
                  manutencaoImplementoVencida
                    ? "text-destructive font-semibold blink-overdue"
                    : "text-muted-foreground"
                }`}
              >
                Hr rodado do implemento: <span className="tabular-nums">{rodadoImplemento}h</span>
                <span className="opacity-70">
                  {" "}
                  (atual {form.h_implemento} − últ. manutenção {form.h_implemento_revisao})
                </span>
              </p>
            )}
          </div>
        )}

        <Field label="Limite p/ considerar vencido (Hr rodado)">
          {isAdmin ? (
            <Select
              value={String(limite)}
              onValueChange={(v) => {
                const next = { ...form, limite_revisao: Number(v) };
                setForm(next);
                save.mutate({ limite_revisao: Number(v) });
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMITES_REVISAO.map((l) => (
                  <SelectItem key={l} value={String(l)}>
                    {l} h
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input value={`${limite} h`} readOnly />
          )}
        </Field>
        </Card>

        {isAdmin && (
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              onClick={() => save.mutate(form)}
              disabled={save.isPending}
              className="flex-1"
            >
              <Save className="w-4 h-4 mr-2" /> Salvar tudo
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive" size="icon">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir equipamento?</AlertDialogTitle>
                  <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => remove.mutate()}
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </Card>

      <Card hidden={isOperador} className="p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Filtros e Lubrificantes
        </h3>

        <Field label="Modelo">
          <Input
            value={form.modelo ?? ""}
            readOnly={ro}
            onChange={(e) => setForm({ ...form, modelo: e.target.value })}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Óleo motor">
            <Input
              value={form.motor_oleo ?? ""}
              onChange={(e) => setForm({ ...form, motor_oleo: e.target.value })}
            />
          </Field>
          <Field label="Óleo hidráulico">
            <Input
              value={form.hidraulico_oleo ?? ""}
              onChange={(e) => setForm({ ...form, hidraulico_oleo: e.target.value })}
            />
          </Field>
          <Field label="Óleo transmissão">
            <Input
              value={form.transmissao_oleo ?? ""}
              onChange={(e) => setForm({ ...form, transmissao_oleo: e.target.value })}
            />
          </Field>
          <Field label="Óleo eixo">
            <Input
              value={form.eixo_oleo ?? ""}
              onChange={(e) => setForm({ ...form, eixo_oleo: e.target.value })}
            />
          </Field>
          <Field label="Óleo tandem">
            <Input
              value={form.tandem_oleo ?? ""}
              onChange={(e) => setForm({ ...form, tandem_oleo: e.target.value })}
            />
          </Field>
          <Field label="Filtro lubrificante">
            <Input
              value={form.filtro_lub ?? ""}
              onChange={(e) => setForm({ ...form, filtro_lub: e.target.value })}
            />
          </Field>
          <Field label="Diesel primário">
            <Input
              value={form.filtro_diesel_p ?? ""}
              onChange={(e) => setForm({ ...form, filtro_diesel_p: e.target.value })}
            />
          </Field>
          <Field label="Diesel secundário">
            <Input
              value={form.filtro_diesel_s ?? ""}
              onChange={(e) => setForm({ ...form, filtro_diesel_s: e.target.value })}
            />
          </Field>
          <Field label="Sep. água">
            <Input
              value={form.filtro_sep_agua ?? ""}
              onChange={(e) => setForm({ ...form, filtro_sep_agua: e.target.value })}
            />
          </Field>
          <Field label="Ar externo">
            <Input
              value={form.filtro_ar_ext ?? ""}
              onChange={(e) => setForm({ ...form, filtro_ar_ext: e.target.value })}
            />
          </Field>
          <Field label="Ar interno">
            <Input
              value={form.filtro_ar_int ?? ""}
              onChange={(e) => setForm({ ...form, filtro_ar_int: e.target.value })}
            />
          </Field>
          <Field label="Transmissão">
            <Input
              value={form.filtro_trans ?? ""}
              onChange={(e) => setForm({ ...form, filtro_trans: e.target.value })}
            />
          </Field>
          <Field label="Hidráulico">
            <Input
              value={form.filtro_hidr ?? ""}
              onChange={(e) => setForm({ ...form, filtro_hidr: e.target.value })}
            />
          </Field>
          <Field label="Respiro">
            <Input
              value={form.filtro_respiro ?? ""}
              onChange={(e) => setForm({ ...form, filtro_respiro: e.target.value })}
            />
          </Field>
          <Field label="Ar cond. 1">
            <Input
              value={form.filtro_ar_cond1 ?? ""}
              onChange={(e) => setForm({ ...form, filtro_ar_cond1: e.target.value })}
            />
          </Field>
          <Field label="Ar cond. 2">
            <Input
              value={form.filtro_ar_cond2 ?? ""}
              onChange={(e) => setForm({ ...form, filtro_ar_cond2: e.target.value })}
            />
          </Field>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            onClick={() => save.mutate(form)}
            disabled={save.isPending}
            className="flex-1"
            variant="default"
          >
            <Save className="w-4 h-4 mr-2" /> Salvar filtros
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setForm({
                ...form,
                motor_oleo: null,
                hidraulico_oleo: null,
                transmissao_oleo: null,
                eixo_oleo: null,
                tandem_oleo: null,
                filtro_lub: null,
                filtro_diesel_p: null,
                filtro_diesel_s: null,
                filtro_sep_agua: null,
                filtro_ar_ext: null,
                filtro_ar_int: null,
                filtro_trans: null,
                filtro_hidr: null,
                filtro_respiro: null,
                filtro_ar_cond1: null,
                filtro_ar_cond2: null,
              })
            }
          >
            <Trash2 className="w-4 h-4 mr-2" /> Limpar
          </Button>
        </div>
      </Card>

      {isAdmin && userId && <EquipamentoCustosNotas equipamento={equip} userId={userId} />}

      {!isOperador && (
        <Link
          to="/equipamentos/$id/manutencao"
          params={{ id }}
          search={{ horimetro: undefined, tipoRevisao: undefined }}
        >
          <Button type="button" variant="outline" className="w-full h-12">
            <Printer className="w-4 h-4 mr-2" /> Formulário de manutenção (imprimir)
          </Button>
        </Link>
      )}
    </div>
  );
}

export default EquipamentoDetail;
