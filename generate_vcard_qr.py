"""
Gera QR Codes com VCARD embutido diretamente no conteudo do codigo.

Instalacao das dependencias:
    pip install -r requirements.txt

Ou, se preferir instalar manualmente:
    pip install qrcode[pil]
"""

from dataclasses import dataclass
from pathlib import Path

import qrcode
from qrcode.image.svg import SvgPathImage


@dataclass(frozen=True)
class Contact:
    """Representa os dados necessarios para montar um VCARD."""

    first_name: str
    last_name: str
    full_name: str
    company: str
    title: str
    phone: str
    email: str
    file_prefix: str


# Replace these example contacts with your own before running the script.
CONTACTS = [
    Contact(
        first_name="Ada",
        last_name="Lovelace",
        full_name="Ada Lovelace",
        company="Example Co.",
        title="Founder",
        phone="+15551234567",
        email="ada@example.com",
        file_prefix="ada",
    ),
    Contact(
        first_name="Alan",
        last_name="Turing",
        full_name="Alan Turing",
        company="Example Co.",
        title="Chief Scientist",
        phone="+15557654321",
        email="alan@example.com",
        file_prefix="alan",
    ),
]


def build_vcard(contact: Contact) -> str:
    """
    Monta o texto VCARD que sera embutido no QR Code.

    Importante: o conteudo gerado e o proprio texto VCARD, nao uma URL.
    """
    lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"FN:{contact.full_name}",
        f"N:{contact.last_name};{contact.first_name};;;",
        f"ORG:{contact.company}",
        f"TITLE:{contact.title}",
        f"TEL;TYPE=CELL:{contact.phone}",
        f"EMAIL;TYPE=INTERNET:{contact.email}",
        "END:VCARD",
    ]

    # VCARD costuma funcionar melhor com quebra de linha CRLF.
    return "\r\n".join(lines)


def create_qr(vcard_text: str) -> qrcode.QRCode:
    """Cria a estrutura do QR Code usando uma biblioteca estavel."""
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(vcard_text)
    qr.make(fit=True)
    return qr


def save_png(qr: qrcode.QRCode, output_path: Path) -> None:
    """Salva o QR Code em formato PNG."""
    image = qr.make_image(fill_color="black", back_color="white")
    image.save(output_path)


def save_svg(qr: qrcode.QRCode, output_path: Path) -> None:
    """Salva o QR Code em formato SVG."""
    image = qr.make_image(image_factory=SvgPathImage)
    image.save(output_path)


def generate_contact_qr(contact: Contact, output_dir: Path) -> None:
    """Gera os arquivos PNG e SVG para um contato."""
    vcard_text = build_vcard(contact)
    qr = create_qr(vcard_text)

    png_path = output_dir / f"{contact.file_prefix}_vcard_qr.png"
    svg_path = output_dir / f"{contact.file_prefix}_vcard_qr.svg"

    save_png(qr, png_path)
    save_svg(qr, svg_path)

    print(f"QR Code gerado com sucesso para {contact.full_name}.")
    print(f"PNG: {png_path}")
    print(f"SVG: {svg_path}")
    print("Conteudo embutido no QR Code:")
    print(vcard_text)
    print()


def main() -> None:
    """Gera os arquivos PNG e SVG para todos os contatos configurados."""
    output_dir = Path(__file__).resolve().parent

    for contact in CONTACTS:
        generate_contact_qr(contact, output_dir)


if __name__ == "__main__":
    main()
