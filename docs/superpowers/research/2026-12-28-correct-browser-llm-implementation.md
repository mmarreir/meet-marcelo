# Correct browser LLM implementation (research)

Date: 2026-12-28. Primary sources only.

## Findings

1. **Pass messages, read `generated_text.at(-1).content`.** Official
   Transformers.js v3 blog example for this exact model:
   `pipeline("text-generation", "onnx-community/Qwen2.5-0.5B-Instruct",
   { dtype: "q4", device: "webgpu" })`, `generator(messages,
   { max_new_tokens: 128 })`, `output[0].generated_text.at(-1).content`.
   Source: https://huggingface.co/blog/transformersjs-v3
2. **Do not force `q4f16`.** `dtype: "auto"` uses q4f16 only with WebGPU
   and shader-f16, otherwise q4 — forcing q4f16 without shader-f16
   produces garbage. Quick tour: fp32 default WebGPU, fp16, q8 default
   WASM, q4. Sources: https://huggingface.co/docs/transformers.js/en/index,
   https://huggingface.co/docs/transformers.js/en/guides/dtypes
3. **Use the model's generation defaults.** Qwen2.5-0.5B-Instruct
   generation_config.json: do_sample true, repetition_penalty 1.1,
   temperature 0.7, top_p 0.8, top_k 20, eos [151645, 151643].
   Source: https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/raw/main/generation_config.json
4. **WebLLM is the robust chat alternative** (MLC-compiled models,
   `CreateMLCEngine` + `engine.chat.completions.create`, streaming,
   usage stats) but WebGPU-only; Qwen2.5-1.5B-Instruct-q4f16_1-MLC is
   ~1.6 GB VRAM. Source: https://webllm.mlc.ai/docs/user/basic_usage.html
5. **Qwen3.5-0.8B-ONNX is multimodal** (Qwen3_5ForConditionalGeneration,
   pipeline_tag image-text-to-text) — not a text-generation drop-in.
   Source: https://huggingface.co/api/models/onnx-community/Qwen3.5-0.8B-ONNX

## Applied

- `dtype: "auto"`, generation params from the model's own
  generation_config (grounded answers slightly cooler).
- Everything else (tiers, guards, extractive safety net) unchanged.
