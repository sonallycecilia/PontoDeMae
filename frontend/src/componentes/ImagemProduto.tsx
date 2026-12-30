import type { Produto } from '../servicos/catalogo'

const pasta = `${import.meta.env.BASE_URL}produtos/`

interface Props {
  produto: Pick<Produto, 'fotos' | 'ilustracao' | 'fundo'>
  foto?: number
  alt?: string
}

/** Mostra a foto da peça ou, enquanto não houver, o desenho. */
export function ImagemProduto({ produto, foto = 0, alt = '' }: Props) {
  const arquivo = produto.fotos[foto]
  return (
    <span className={`imagem-produto fundo-${produto.fundo}`}>
      <img
        className={arquivo ? 'foto' : 'desenho'}
        src={pasta + (arquivo ?? produto.ilustracao)}
        alt={alt}
      />
    </span>
  )
}
