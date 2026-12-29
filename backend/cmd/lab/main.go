package main

import (
	"fmt"
	"log"
	"math"

	"github.com/rafaleonen/movie-rag/backend/internal/ollama"
)

// prefix avisa ao embeddinggemma qual é a tarefa: comparar frases.
// O modelo foi treinado com esses textos, então usá-los melhora o resultado.
const prefix = "task: sentence similarity | query: "

// dotProduct multiplica os números de mesma posição e soma tudo.
// Ex.: [2,1] e [4,2] => 2*4 + 1*2 = 10
// Quanto mais os vetores "concordam" nas posições, maior o resultado.
func dotProduct(a, b []float32) float64 {
	var sum float64
	for i := range a {
		sum += float64(a[i]) * float64(b[i])
	}
	return sum
}

// magnitude calcula o comprimento do vetor (a seta), usando Pitágoras.
// Ex.: [3,4] => raiz(3*3 + 4*4) = raiz(25) = 5
// O produto escalar de um vetor com ele mesmo já é a soma dos quadrados.
func magnitude(v []float32) float64 {
	return math.Sqrt(dotProduct(v, v))
}

// cosineSimilarity mede o quanto dois vetores apontam para a mesma direção.
// Divide o produto escalar pelos tamanhos, para que o comprimento não conte.
//
//	 1 = mesma direção (sentido muito parecido)
//	 0 = nada em comum
//	-1 = direções opostas
//
// No pgvector, o operador <=> devolve a distância: 1 - cosseno.
func cosineSimilarity(a, b []float32) float64 {
	return dotProduct(a, b) / (magnitude(a) * magnitude(b))
}

// main gera o vetor de cada frase e compara a primeira com todas as outras.
func main() {
	sentences := []string{
		"náufrago tenta voltar pra casa", // a referência
		"marinheiro perdido no mar",
		"astronauta preso em outro planeta",
		"receita de bolo de cenoura",
	}

	// Coloca o prefixo na frente de cada frase.
	texts := make([]string, len(sentences))
	for i, sentence := range sentences {
		texts[i] = prefix + sentence
	}

	// Uma só chamada ao Ollama devolve um vetor por frase, na mesma ordem.
	vectors, err := ollama.Embed(texts)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println("dimensions:", len(vectors[0]))
	fmt.Println("comparing with:", sentences[0])

	// Começa em 1 para não comparar a primeira frase com ela mesma.
	for i := 1; i < len(sentences); i++ {
		fmt.Printf("%.3f  %s\n", cosineSimilarity(vectors[0], vectors[i]), sentences[i])
	}
}
