const {createEventLabel} = require('./createEventLabel.cjs')

const event =     {
    id: 101,
    title: "New Year",
    city: "New York",
    category: "holiday"
}

console.log(createEventLabel(event))