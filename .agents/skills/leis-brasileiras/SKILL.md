---
name: leis-brasileiras
description: Localize, resuma ou cite legislação brasileira usando a base ctresb/leis e confirme o texto e a vigência em fonte oficial.
---

# Leis brasileiras

Use a base [ctresb/leis](https://github.com/ctresb/leis) para localizar normas brasileiras em Markdown. A base reúne normas federais, estaduais, municipais e de reguladores, mas a conversão pode conter erros e não é fonte oficial.

## Fluxo

1. Identifique a jurisdição, o tipo e o número da norma, o dispositivo ou tema e a data relevante para a pergunta.
2. Consulte o `README.md` e os arquivos de cobertura/progresso do repositório para entender a organização e os limites da coleção. Pesquise o arquivo pertinente no GitHub ou numa cópia local existente; não clone nem copie todo o corpus para uma consulta pontual.
3. Leia o cabeçalho e confira os metadados disponíveis, em especial a URL da fonte, versão do texto, situação, revogação e data de atualização.
4. Abra a fonte oficial indicada e confirme a redação, alterações e vigência na data relevante. Prefira Planalto, Diário Oficial ou o portal oficial do órgão legislativo/regulador competente. Para perguntas sobre legislação atual, pesquise na web; não conclua vigência apenas pela cópia Markdown.
5. Responda com a identificação da norma e do artigo, a jurisdição, a data de referência e links para a fonte oficial. Inclua o arquivo de `ctresb/leis` como referência auxiliar quando útil e indique a data da consulta.

## Cuidados

- Trate o Markdown como índice e apoio de leitura. Se não conseguir verificar a fonte oficial, diga isso claramente e não apresente a situação como confirmada.
- Diferencie o texto legal, um resumo e uma interpretação. Apresente incertezas quando a redação, as alterações ou a aplicação dependerem de contexto.
- Não execute scripts de extração ou atualização da base como parte de uma consulta comum. Não copie o corpus para este projeto sem pedido específico.
- Use a skill apenas para legislação brasileira; para outros países, procure as fontes oficiais da jurisdição correspondente.
