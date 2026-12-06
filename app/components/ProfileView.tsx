"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Perfil } from "../types";
import Avatar from "./ui/Avatar";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Dialog from "./ui/Dialog";
import Input from "./ui/Input";

type ProfileViewProps = {
  profile: Perfil;
  email: string;
  initialAvatarUrl: string | null;
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default function ProfileView({
  profile,
  email,
  initialAvatarUrl,
}: ProfileViewProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile.nome);
  const [nameError, setNameError] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [avatarPath, setAvatarPath] = useState<string | null>(profile.avatar_path);
  const [avatarError, setAvatarError] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [statusMessage, setStatusMessage] = useState("");

  async function handleSaveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameError("");
    setStatusMessage("");

    const cleanName = name.trim();
    if (!cleanName) {
      setNameError("Informe seu nome.");
      return;
    }

    setSavingName(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ nome: cleanName })
        .eq("id", profile.id);

      if (error) {
        setNameError("Não foi possível atualizar seu nome.");
        return;
      }

      setStatusMessage("Nome atualizado.");
      router.refresh();
    } finally {
      setSavingName(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarError("");
    setStatusMessage("");

    const extension = ALLOWED_MIME_TYPES[file.type];
    if (!extension) {
      setAvatarError("Envie uma imagem JPEG, PNG ou WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("A imagem deve ter no máximo 2 MB.");
      event.target.value = "";
      return;
    }

    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const nextPath = `${profile.id}/avatar.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(nextPath, file, {
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) {
        setAvatarError("Não foi possível enviar a foto.");
        return;
      }

      if (avatarPath && avatarPath !== nextPath) {
        await supabase.storage.from("avatars").remove([avatarPath]);
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_path: nextPath })
        .eq("id", profile.id);

      if (updateError) {
        setAvatarError("Foto enviada, mas falhou ao atualizar o perfil.");
        return;
      }

      const { data: signed } = await supabase.storage
        .from("avatars")
        .createSignedUrl(nextPath, 3600);

      setAvatarPath(nextPath);
      setAvatarUrl(signed?.signedUrl ?? null);
      setStatusMessage("Foto de perfil atualizada.");
      router.refresh();
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  }

  async function handleDeleteAccount() {
    setDeleteError("");
    if (deleteConfirmation.trim().toUpperCase() !== "EXCLUIR") {
      setDeleteError("Digite EXCLUIR para confirmar.");
      return;
    }

    setDeletingAccount(true);
    try {
      const response = await fetch("/api/account/delete", { method: "POST" });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        setDeleteError(body.error ?? "Não foi possível excluir a conta.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setDeleteError("Falha de conexão ao excluir a conta.");
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Perfil
        </h1>
        <p className="mt-1 text-sm text-muted">
          Gerencie seus dados pessoais, foto e conta de acesso.
        </p>
      </div>

      {statusMessage && (
        <p
          role="status"
          className="rounded-xl border border-income/30 bg-income/10 px-4 py-3 text-sm font-medium text-income"
        >
          {statusMessage}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-foreground">Foto de perfil</h2>
          <p className="mt-1 text-sm text-muted">
            Formatos aceitos: JPEG, PNG ou WebP de até 2 MB.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Avatar src={avatarUrl} name={name} size="lg" />
            <div className="flex flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="sr-only"
                aria-label="Selecionar foto de perfil"
              />
              <Button
                variant="secondary"
                loading={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload aria-hidden="true" className="h-4 w-4" />
                Alterar foto
              </Button>
              {avatarError && (
                <p role="alert" className="text-xs font-medium text-expense">
                  {avatarError}
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">Dados da conta</h2>
            <Badge tone={profile.role === "admin" ? "brand" : "neutral"}>
              {profile.role === "admin" ? "Administrador" : "Usuário"}
            </Badge>
          </div>

          <form onSubmit={handleSaveName} noValidate className="mt-5 flex flex-col gap-4">
            <Input label="E-mail" value={email} disabled />
            <Input
              label="Nome"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError("");
              }}
              error={nameError}
            />
            <div className="flex justify-end">
              <Button type="submit" loading={savingName}>
                Salvar
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card className="border-expense/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Excluir conta e dados
            </h2>
            <p className="mt-1 text-sm text-muted">
              Remove definitivamente seu perfil, foto, transações, metas, orçamentos e carteira.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteDialogOpen(true)}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Excluir conta
          </Button>
        </div>
      </Card>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeleteConfirmation("");
          setDeleteError("");
        }}
        title="Confirmar exclusão da conta"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            Esta ação apaga permanentemente sua conta e todos os dados financeiros associados. Para confirmar, digite <strong className="text-foreground">EXCLUIR</strong> abaixo.
          </p>
          <Input
            label="Confirmação"
            placeholder="EXCLUIR"
            value={deleteConfirmation}
            onChange={(e) => {
              setDeleteConfirmation(e.target.value);
              if (deleteError) setDeleteError("");
            }}
            error={deleteError}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              loading={deletingAccount}
              onClick={handleDeleteAccount}
            >
              Excluir definitivamente
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
