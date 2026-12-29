package ollama

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
)

// Embed pede ao Ollama um vetor para cada texto, em uma só chamada.
// Os vetores voltam na mesma ordem dos textos, com 768 números cada.
func Embed(texts []string) ([][]float32, error) {
	body, err := json.Marshal(map[string]any{
		"model": "embeddinggemma:300m-qat-q8_0",
		"input": texts,
	})
	if err != nil {
		return nil, err
	}
	resp, err := http.Post("http://localhost:11434/api/embed", "application/json", bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		msg, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("ollama returned %s: %s", resp.Status, msg)
	}
	var out struct {
		Embeddings [][]float32 `json:"embeddings"`
	}
	err = json.NewDecoder(resp.Body).Decode(&out)
	return out.Embeddings, err
}
