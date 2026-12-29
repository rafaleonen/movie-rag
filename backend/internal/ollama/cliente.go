package ollama

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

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
		return nil, fmt.Errorf("ollama answer %s", resp.Status)
	}

	var out struct {
		Embeddings [][]float32 `json:"embeddings"`
	}

	err = json.NewDecoder(resp.Body).Decode(&out)

	return out.Embeddings, err
}
