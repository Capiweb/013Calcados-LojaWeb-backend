"use client";
import { Instagram } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTicket } from "../../context/TicketContext";
import { useTheme } from "../../context/ThemeContext";
import { useColors } from "../useColors";

const Footer = () => {
  const { colors } = useColors();
  const { theme } = useTheme();
  const { setIsTicketModalOpen } = useTicket();

  return (
    <footer className="bg-neutral-50 dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-700 mt-16 md:mt-20">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 lg:gap-12">
          {/* Institucional */}
          <div>
            <h3
              className="flex items-center gap-2 text-base md:text-lg font-bold mb-4 md:mb-6"
              style={{ color: colors?.primary["600"] }}
            >
              <Image
                src={theme === "dark" ? "/Logo_branca.png" : "/Logo_preta.png"}
                alt="Logo 013 Calçados"
                width={30}
                height={30}
              />
              013 CALÇADOS
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="#time"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("time");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  Estilo e conforto para toda a família. Mais de 10 anos
                  oferecendo os melhores calçados com qualidade e preços
                  competitivos.
                </Link>
              </li>{" "}
            </ul>
          </div>

          {/* Soluções */}
          {/* <div> */}
          {/* <h3
              className="flex items-center gap-2 text-lg font-bold mb-6"
              style={{ color: colors?.primary["600"] }}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Links Rápidos
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("servicos");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 hover:text-neutral-900 transition"
                >
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("servicos");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 hover:text-neutral-900 transition"
                >
                  Nossas Lojas
                </Link>
              </li>
              <li>
                <Link
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("servicos");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 hover:text-neutral-900 transition"
                >
                  Política de Troca
                </Link>
              </li>
              <li>
                <Link
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("servicos");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 hover:text-neutral-900 transition"
                >
                  Perguntas Frequentes
                </Link>
              </li>
              <li>
                <Link
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById("servicos");
                    if (element) {
                      const elementPosition =
                        element.getBoundingClientRect().top + window.scrollY;
                      window.scrollTo({
                        top: elementPosition - 15,
                        behavior: "smooth",
                      });
                    }
                  }}
                  className="text-neutral-600 hover:text-neutral-900 transition"
                >
                  Trabalhe Conosco
                </Link>
              </li>
            </ul> */}
          {/* </div> */}

          {/* Categorias */}
          <div>
            <h3
              className="flex items-center gap-2 text-base md:text-lg font-bold mb-4 md:mb-6"
              style={{ color: colors?.primary["600"] }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              Categorias
            </h3>
            <ul className="space-y-2 md:space-y-3">
              <li>
                <Link
                  href="/produtos?categoria=masculino&limit=30&page=1"
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  Masculino
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?categoria=feminino&limit=30&page=1"
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  Feminino
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?categoria=esportivos&limit=30&page=1"
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  Esportivo
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?emPromocao=true&limit=30&page=1"
                  className="text-neutral-600 hover:text-neutral-900 transition font-semibold"
                  style={{ color: colors?.primary["600"] }}
                >
                  Promoções
                </Link>
              </li>
              <li>
                <Link
                  href="/produtos?limit=30&page=1"
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  Novidades
                </Link>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3
              className="flex items-center gap-2 text-base md:text-lg font-bold mb-4 md:mb-6"
              style={{ color: colors?.primary["600"] }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
              </svg>
              Contato
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">
              Celso Ramos de Oliveira 201
              <br />
              Vila Antártica - Praia Grande-SP
              <br />
              <span
                style={{ color: colors?.primary["600"] }}
                className="font-semibold"
              >
                CEP: 11721010
              </span>
            </p>

            <Link
              href="https://wa.me/+5513981160933"
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
            >
              WhatsApp
            </Link>
          </div>

          {/* Redes Sociais */}
          <div>
            <h3
              className="flex items-center gap-2 text-base md:text-lg font-bold mb-4 md:mb-6"
              style={{ color: colors?.primary["600"] }}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54-2.03-2.71-4.04 5.25h15.5L9.96 9.5z" />
              </svg>
              Redes Sociais
            </h3>
            <div className="flex gap-3">
              <Link
                href="https://www.instagram.com/013.calcados"
                target="_blank"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full transition"
                style={{
                  backgroundColor: colors?.primary["500"],
                  color: "white",
                }}
                title="Instagram"
              >
                <Instagram className="w-5 h-5 text-white" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">{/* <FormFooter /> */}</div>
      {/* Copyright */}
      <div className="bg-neutral-800 text-neutral-200 text-sm">
        <div
          className="max-w-7xl mx-auto px-4 py-6 md:py-8 
                  flex flex-col gap-4 
                  md:flex-row md:items-center md:justify-between"
        >
          {/* Texto */}
          <p className="text-start md:text-left">
            © 2026 013 Calçados. Todos os direitos reservados.
          </p>

          {/* Links */}
          <ul
            className="flex flex-col items-end gap-3  
                   md:flex-row md:gap-4"
          >
            <li>
              <Link
                href="/politica-de-privacidade"
                className="underline underline-offset-2 hover:text-white transition"
              >
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link
                href="/termos-de-uso"
                className="underline underline-offset-2 hover:text-white transition"
              >
                Termos de Uso
              </Link>
            </li>
            <li>
              <Link
                href="/cookies"
                className="underline underline-offset-2 hover:text-white transition"
              >
                Cookies
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
