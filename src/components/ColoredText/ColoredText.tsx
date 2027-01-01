export const coloredTextcolors = [
  '#3490dc',
  '#6574cd',
  '#9561e2',
  '#f66d9b',
  '#f6993f',
  '#38c172',
  '#4dc0b5',
  '#6cb2eb',
]

type ColoredTextProps = {
  content: string
}

export const ColoredText = ({ content }: ColoredTextProps) => {
  const text = content.split(' ')
  let offset = 0

  return (
    <div className="flex flex-wrap">
      {text.map((word, index) => {
        const startPos = offset
        offset += word.length + 1
        return (
          <span
            style={{ color: coloredTextcolors[index % coloredTextcolors.length] }}
            className="px-1 py-0.5 hover:bg-gray-100 hover:cursor-pointer"
            key={`${word}-${startPos}`}
          >
            {`${word} `}
          </span>
        )
      })}
    </div>
  )
}
