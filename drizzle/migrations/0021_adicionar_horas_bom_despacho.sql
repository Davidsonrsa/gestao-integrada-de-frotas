ALTER TABLE public.medicoes_diarias
  ADD COLUMN horas_produtivas numeric,
  ADD COLUMN horas_improdutivas numeric,
  ADD COLUMN valor_hora_improdutiva numeric;

COMMENT ON COLUMN public.medicoes_diarias.horas_produtivas IS 'Horas produtivas lançadas no dia; usado pela medição de Bom Despacho.';
COMMENT ON COLUMN public.medicoes_diarias.horas_improdutivas IS 'Horas improdutivas lançadas no dia; usado pela medição de Bom Despacho.';
COMMENT ON COLUMN public.medicoes_diarias.valor_hora_improdutiva IS 'Valor da hora improdutiva vigente no lançamento; Bom Despacho utiliza 72,50.';