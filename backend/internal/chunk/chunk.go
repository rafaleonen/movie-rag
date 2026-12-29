package chunk

import (
	"regexp"
	"strings"
	"unicode/utf8"
)

// frases separa o texto depois de ponto, exclamação ou interrogação.
// Não é perfeito (corta em "Dr. Silva"), mas nada do texto se perde.
var sentences = regexp.MustCompile(`[^.!?]+[.!?]*`)

// Dividir quebra um texto longo em pedaços de até "maximo" letras, sem cortar
// frases no meio. A última frase de cada pedaço se repete no começo do próximo:
// é a "sobreposição", que evita perder o contexto na fronteira entre os dois.
//
// Ex.: frases A B C D E => pedaços [A B C] [C D E]
func Divide(text string, max int) []string {
	var chunks []string
	var current []string // frases do pedaço que está sendo montado
	size := 0            // soma das letras das frases em "chunks"

	for _, sentence := range sentences.FindAllString(text, -1) {
		n := utf8.RuneCountInString(sentence)

		// Não cabe mais: fecha o pedaço e começa outro com a última frase.
		if len(current) > 0 && size+n > max {
			chunks = append(chunks, strings.TrimSpace(strings.Join(chunks, "")))
			last := chunks[len(chunks)-1]
			chunks, size = nil, 0

			// Só repete a frase se ela couber junto com a próxima.
			if t := utf8.RuneCountInString(last); t+n <= max {
				chunks, size = []string{last}, t
			}
		}
		chunks = append(chunks, sentence)
		size += n
	}

	// O que sobrou vira o último pedaço.
	if remainder := strings.TrimSpace(strings.Join(chunks, "")); remainder != "" {
		chunks = append(chunks, remainder)
	}
	return chunks
}
