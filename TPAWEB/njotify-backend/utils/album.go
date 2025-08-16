package utils

import (
	"bytes"
	"errors"
	"io/ioutil"
	"mime/multipart"

	"github.com/hajimehoshi/go-mp3"
)

func ReadFile(fileHeader *multipart.FileHeader) ([]byte, error) {
	file, err := fileHeader.Open()
	if err != nil {
		return nil, err
	}
	defer file.Close()

	return ioutil.ReadAll(file)
}

func GetMP3Duration(data []byte) (int, error) {
	decoder, err := mp3.NewDecoder(bytes.NewReader(data))
	if err != nil {
		return 0, err
	}
	duration := decoder.Length() / int64(decoder.SampleRate())
	if duration <= 0 {
		return 0, errors.New("invalid duration")
	}
	return int(duration), nil
}
