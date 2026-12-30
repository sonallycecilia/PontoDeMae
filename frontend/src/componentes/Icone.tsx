const desenhos = {
  sacola: (
    <>
      <path d="M5 9h14l1.2 11H3.8L5 9Z" />
      <path d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4" />
    </>
  ),
}

/** Ícone decorativo, na cor do texto. Botão só com ícone precisa de `aria-label`. */
export function Icone({ nome }: { nome: keyof typeof desenhos }) {
  return (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {desenhos[nome]}
    </svg>
  )
}
