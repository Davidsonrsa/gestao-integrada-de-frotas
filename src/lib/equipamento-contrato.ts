/** Os dados contratuais do equipamento seguem a edição administrativa no banco. */
export function podeEditarContrato(role: string | null): boolean {
  return role === "admin";
}
