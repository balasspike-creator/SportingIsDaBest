# Image Targets · Placas do Sporting CP

Esta pasta é copiada automaticamente pelo webpack para `dist/image-targets/`.

Quando tiveres os ficheiros reais de Image Target exportados no formato 8th Wall (`.json` + imagem `.jpg`/`.png` de referência), coloca-os aqui e regista-os em `manifest.json`:

```json
{
  "targets": [
    {
      "name": "placa-peyroteo",
      "legendId": "placa-peyroteo",
      "jsonUrl": "./image-targets/placa-peyroteo.json",
      "physicalWidthMeters": 0.45
    },
    {
      "name": "placa-stromp",
      "legendId": "placa-stromp",
      "jsonUrl": "./image-targets/placa-stromp.json",
      "physicalWidthMeters": 0.45
    },
    {
      "name": "placa-carlos-lopes",
      "legendId": "placa-carlos-lopes",
      "jsonUrl": "./image-targets/placa-carlos-lopes.json",
      "physicalWidthMeters": 0.45
    }
  ]
}
```

## Boas práticas para placas metálicas ao ar livre

1. **Testa primeiro em papel mate A4/A3** antes de ir para o chão em Alvalade.
2. **Recorta a área com maior contraste** (nome + gravação + cantos da placa), evitando reflexos especulares diretos.
3. **Ancoragem híbrida Image Target + SLAM**: já implementada em `src/ar/image-targets.ts` — ao primeiro `reality.imagefound`, o atleta fica fixo na vertical no mundo real para não piscar quando o adepto inclina o telemóvel para ler o cartão.
4. **Escala V3 (OCR + SLAM)**: acima de ~20 placas parecidas, recomenda-se substituir o matching puramente visual por OCR combinado com SLAM.
