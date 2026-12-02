ALTER TABLE public.equipamentos
  ADD COLUMN dados_contrato text,
  ADD COLUMN contrato_inicio date,
  ADD COLUMN contrato_termino date;

CREATE OR REPLACE FUNCTION public.equipamentos_enforce_contract_perms()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF NEW.dados_contrato IS DISTINCT FROM OLD.dados_contrato
     OR NEW.contrato_inicio IS DISTINCT FROM OLD.contrato_inicio
     OR NEW.contrato_termino IS DISTINCT FROM OLD.contrato_termino
  THEN
    RAISE EXCEPTION 'Somente o administrador pode alterar os dados do contrato';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER equipamentos_contract_perms
BEFORE UPDATE ON public.equipamentos
FOR EACH ROW
EXECUTE FUNCTION public.equipamentos_enforce_contract_perms();