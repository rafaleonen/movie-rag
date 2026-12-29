package ollama

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
)

// chatModel é o LLM que escreve a resposta. O embeddinggemma só cria vetores.
const chatModel = "gemma3:4b"

// message é uma fala da conversa. Role diz quem fala:
// "system" dá as regras, "user" é a pessoa e "assistant" é o modelo.
type message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

// Chat envia as regras e a pergunta ao LLM e devolve o texto da resposta.
//   - stream false: espera a resposta inteira, em vez de receber aos poucos.
//   - temperature baixa: respostas mais previsíveis e com menos invenção.
//
// O ctx cancela a geração se quem perguntou desistir da requisição.
func Chat(ctx context.Context, instructions, question string) (string, error) {
	body, err := json.Marshal(map[string]any{
		"model": chatModel,
		"messages": []message{
			{Role: "system", Content: instructions},
			{Role: "user", Content: question},
		},
		"stream":  false,
		"options": map[string]any{"temperature": 0.2},
	})
	if err != nil {
		return "", err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://localhost:11434/api/chat", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		msg, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("ollama returned %s: %s", resp.Status, msg)
	}

	var out struct {
		Message message `json:"message"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return "", err
	}
	return out.Message.Content, nil
}
