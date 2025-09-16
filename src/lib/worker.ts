import {
    AutoTokenizer,
    MusicgenForConditionalGeneration,
    type PreTrainedModel,
    type PreTrainedTokenizer,
    BaseStreamer,
    RawAudio,
} from "@huggingface/transformers";
import { encodeWAV } from "./util";

let tokenizer: PreTrainedTokenizer;
let model: PreTrainedModel;

class MusicGen {
    static MODEL_ID = "Xenova/musicgen-small";
    static tokenizer: PreTrainedTokenizer | null = null;
    static model: PreTrainedModel | null = null;
    static isInitialized = false;

    static files: Record<string, { loaded: number; total: number }> = {};

    static progressCallback(data: any) {
        if (data.status !== "progress") return;

        const { file, loaded, total } = data;

        if (!this.files[file]) {
            this.files[file] = { loaded, total };
        }

        this.files[file].loaded = loaded;
        this.files[file].total = total;

        const items = Object.values(this.files);

        let _loaded = 0;
        let _total = 0;

        for (const item of items) {
            _loaded += item.loaded;
            _total += item.total;
        }

        const progress = _loaded / _total;
        self.postMessage({ type: "modelLoadingProgress", data: progress });
    }

    static async getTokenizer() {
        if (this.tokenizer) return this.tokenizer;

        try {
            console.log("Initializing tokenizer...");
            this.tokenizer = await AutoTokenizer.from_pretrained(this.MODEL_ID);
            console.log("Tokenizer loaded successfully");
        } catch (err) {
            console.error("Tokenizer initialization error:", err);
            self.postMessage({ type: "modelLoadingError", data: err });
        }

        return this.tokenizer as PreTrainedTokenizer;
    }

    static async getModel(dtype: any) {
        if (this.model) return this.model;

        try {
            console.log("Initializing model...");
            self.postMessage({ type: "modelLoading" });
            this.model = await MusicgenForConditionalGeneration.from_pretrained(this.MODEL_ID, {
                dtype,
                progress_callback: this.progressCallback.bind(MusicGen),
            });
            console.log("Model loaded successfully");
        } catch (err) {
            console.error("Model initialization error:", err);
            self.postMessage({ type: "modelLoadingError", data: err });
        }

        this.isInitialized = true;
        return this.model as PreTrainedModel;
    }
}

async function initializeModel() {
    tokenizer = await MusicGen.getTokenizer();

    const dtype = {
        text_encoder: "q8",
        decoder_model_merged: "q8",
        encodec_decode: "fp32",
    };

    model = await MusicGen.getModel(dtype);
    self.postMessage({ type: "modelReady" });
    console.log(model.config);
    console.log(model.generation_config);
}

type GenerateAudioParams = {
    prompt: string;
    guidance_scale: number;
    temperature: number;
    duration: number;
};

async function generateAudio({ prompt, guidance_scale, temperature, duration }: GenerateAudioParams) {
    if (!MusicGen.isInitialized) {
        await initializeModel();
        if (!MusicGen.isInitialized) return; // Still failed to initialize
    }

    try {
        console.log("Tokenizing prompt:", prompt);
        const inputs = tokenizer(prompt);
        console.log("Inputs given to model:", inputs);

        const max_new_tokens = Math.min(
            Math.max(Math.floor(duration * 50), 1) + 4,
            model.generation_config?.max_length as number
        );

        let num_tokens = 0;
        const streamer = {
            put(value: any) {
                const percent = value === undefined ? 1 : ++num_tokens / max_new_tokens;
                self.postMessage({ type: "audioGenerationProgress", data: percent });
            },

            end() {
                self.postMessage({ type: "audioGenerationProgress", data: 1 });
            },
        };

        console.log("Starting audio generation...");
        self.postMessage({ type: "generatingAudio" });

        const audio_values = await model.generate({
            ...inputs,
            max_new_tokens,
            guidance_scale,
            temperature,
            streamer,
        });

        console.log("Audio values received:", audio_values);

        // @ts-ignore
        const sampling_rate = model.config.audio_encoder.sampling_rate;

        if (audio_values && "data" in audio_values && audio_values.data) {
            // Cast the data to Float32Array for encodeWAV
            const audioData = audio_values.data as Float32Array;
            const wav = encodeWAV(audioData, sampling_rate);
            const blob = new Blob([wav], { type: "audio/wav" });
            const url = URL.createObjectURL(blob);

            self.postMessage({ type: "audioGenerated", data: url });
            console.log("Audio generation completed successfully");
        } else {
            throw new Error("No audio data received from model");
        }
    } catch (err) {
        console.error("Generation error:", err);
        console.error("Error details:", {
            prompt,
            isInitialized: MusicGen.isInitialized,
            hasTokenizer: !!tokenizer,
            hasModel: !!model,
        });
    }
}

self.addEventListener("message", async (event) => {
    const { type, data } = event.data;

    switch (type) {
        case "init":
            await initializeModel();
            break;
        case "generateAudio":
            await generateAudio(data);
            break;
    }
});
