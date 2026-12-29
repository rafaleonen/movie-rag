package main

import (
	"fmt"
	"log"
	"math"

	"github.com/rafaleonen/movie-rag/backend/internal/ollama/internal/ollama"
)

// prefixo avisa ao embeddinggemma qual é a tarefa: comparar frases.
// O modelo foi treinado com esses textos, então usá-los melhora o resultado.
const prefixo = "task: sentence similarity | query: "

// Multiplica os números de mesma posição e soma tudo.
// Ex.: [2,1] e [4,2] => 2*4 + 1*2 = 10
// Quanto mais os vetores "concordam" nas posições, maior o resultado.
func scalarProduct(a, b []float32) float64 {
	var soma float64
	for i := range a {
		soma += float64(a[i]) * float64(b[i])
	}
	return soma
}

// Tamanho calcula o comprimento do vetor (a seta), usando Pitágoras.
// Ex.: [3,4] => raiz(3*3 + 4*4) = raiz(25) = 5
// O produto escalar de um vetor com ele mesmo já é a soma dos
func size(v []float32) float64 {
	return math.Sqrt(scalarProduct(v, v))
}

// cosseno mede o quanto dois vetores apontam para a mesma direção.
// Divide o produto escalar pelos tamanhos, para que o comprimento não conte.
//
//	 1 = mesma direção (sentido muito parecido)
//	 0 = nada em comum
//	-1 = direções opostas
//
// No pgvector, o operador <=> devolve a distância: 1 - cosseno.

// cosseno mede o quanto dois vetores apontam para a mesma direção.
// Divide o produto escalar pelos tamanhos, para que o comprimento não conte.
//
//	 1 = mesma direção (sentido muito parecido)
//	 0 = nada em comum
//	-1 = direções opostas
//
// No pgvector, o operador <=> devolve a distância: 1 - cosseno.
func cosseno(a, b []float32) float64 {
	return scalarProduct(a, b) / (size(a) * size(b))
}

// main gera o vetor de cada frase e compara a primeira com todas as outras.
func main() {
	frases := []string{
		"náufrago tenta voltar pra casa", // a referência
		"marinheiro perdido no mar",
		"astronauta preso em outro planeta",
		"receita de bolo de cenoura",
	}

	// Coloca o prefixo na frente de cada frase.
	textos := make([]string, len(frases))
	for i, frase := range frases {
		textos[i] = prefixo + frase
	}

	// Uma só chamada ao Ollama devolve um vetor por frase, na mesma ordem.
	vetores, err := ollama.Embed(textos)
	if err != nil {
		log.Fatal(err)
	}

	fmt.Println("dimensões:", len(vetores[0]))
	fmt.Println("comparando com:", frases[0])

	// Começa em 1 para não comparar a primeira frase com ela mesma.
	for i := 1; i < len(frases); i++ {
		fmt.Printf("%.3f  %s\n", cosseno(vetores[0], vetores[i]), frases[i])
	}
}
