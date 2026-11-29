export default function BotaoMenu({ ativo, imagem, larguraImagem, alturaImagem, altura, texto, onClick }) {
  const tamanhoAltura = alturaImagem || altura || larguraImagem

  return (
    <div className="w-full">
      <button
        onClick={onClick}
        className={`flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center text-[11px] font-semibold leading-tight transition sm:text-xs md:h-11 md:min-h-0 md:flex-row md:justify-start md:gap-3 md:px-3 md:py-0 md:text-left md:text-sm ${
          ativo ? "bg-[#65BA69] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <img
          src={imagem}
          alt=""
          style={{ width: larguraImagem, height: tamanhoAltura }}
          className={`shrink-0 object-contain ${ativo ? "brightness-0 invert" : ""}`}
        />
        <span className="max-w-full whitespace-normal md:whitespace-nowrap">{texto}</span>
      </button>
    </div>
  )
}
