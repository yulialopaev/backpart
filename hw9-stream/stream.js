import {createReadStream} from "node:fs";

// Читаем файл по частям (по 3 символа) в кодировке utf8
const source = createReadStream('numbers.txt', {highWaterMark: 3, encoding: 'utf8'});

let sum = 0; // общая сумма всех чисел
let tail = ""; // неполный конец прошлого чанка (число могло оборваться)

// Превращает строку в число и прибавляет к сумме.
// Если это не число, выводит сообщение и пропускает значение.
function processValue(value) {
    const number = Number(value);
    if (Number.isNaN(number)) {
        console.log("invalid number", value)
        return
    }
    sum += number;
}

// Срабатывает на каждую новую часть файла
source.on("data", chunk => {
    // Приклеиваем хвост от прошлого чанка к началу нового
    const text = tail + chunk; // string
    // Делим текст на части по запятой
    const parts = text.split(","); // string[]
    // Последняя часть может быть неполным числом, поэтому убираем её из массива
    const rest = parts.pop();
    // Остальные части завершены: считаем их
    parts.forEach(processValue);
    // Сохраняем неполную часть до следующего чанка
    tail = rest
})

// Файл прочитан целиком: последний хвост тоже число, учитываем его
source.on("end", () => {
    processValue(tail);
    console.log(sum)
})

// Ошибка чтения: если файла нет, выводим понятное сообщение
source.on("error", error => {
    if (error.code === "ENOENT") return console.log('File not found')
    console.error(error)
})