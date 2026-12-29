package chunk

import (
	"regexp"
	"strings"
	"unicode/utf8"
)

// sentences separa o texto depois de ponto, exclamação ou interrogação.
// Não é perfeito (corta em "Dr. Silva"), mas nada do texto se perde.
var sentences = regexp.MustCompile(`[^.!?]+[.!?]*`)

// Split quebra um texto longo em pedaços de até "maxChars" letras, sem cortar
// frases no meio. A última frase de cada pedaço se repete no começo do próximo:
// é a "sobreposição", que evita perder o contexto na fronteira entre os dois.
//
// Ex.: frases A B C D E => pedaços [A B C] [C D E]
func Split(text string, maxChars int) []string {
	var chunks []string
	var current []string // frases do pedaço que está sendo montado
	size := 0            // soma das letras das frases em "current"

	for _, sentence := range sentences.FindAllString(text, -1) {
		n := utf8.RuneCountInString(sentence)

		// Não cabe mais: fecha o pedaço e começa outro com a última frase.
		if len(current) > 0 && size+n > maxChars {
			chunks = append(chunks, strings.TrimSpace(strings.Join(current, "")))
			last := current[len(current)-1]
			current, size = nil, 0

			// Só repete a frase se ela couber junto com a próxima.
			if t := utf8.RuneCountInString(last); t+n <= maxChars {
				current, size = []string{last}, t
			}
		}
		current = append(current, sentence)
		size += n
	}

	// O que sobrou vira o último pedaço.
	if rest := strings.TrimSpace(strings.Join(current, "")); rest != "" {
		chunks = append(chunks, rest)
	}
	return chunks
}
