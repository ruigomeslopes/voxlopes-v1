# Página: Currículo / Experiência Profissional

> **Rota:** `/cv`
> **Ciclo:** Identity Loop — Etapa 2 de 2

---

## Visão Rápida

| | Mobile (< 768px) | Tablet (768–1024px) | Desktop (> 1024px) |
|---|---|---|---|
| **Layout** | Stack vertical, uma categoria de cada vez | Timeline/blocos, igual ao Desktop | Timeline cronológica ou blocos limpos |
| **Download PDF** | Botão fixo ou de destaque | Botão de destaque | Botão de grande destaque |
| **Dock** | FAB no canto inferior direito | Menu Bar flutuante no topo | Menu Bar flutuante no topo |

---

## Desktop (> 1024px)

### Regra Global de Privacidade
- Sem dados sensíveis visíveis em texto simples (morada, telemóvel, email exposto). Qualquer contacto direto é remetido para o **Modal de Contactos**.
- Botão de **Download do Currículo Oficial (PDF)** muito visível no topo da página.

### Layout
Apresentação em formato de **Timeline cronológica** ou blocos limpos, organizados nas seguintes categorias:

1. **Experiência Profissional** — Empresa, Cargo, Datas, Descrição de tarefas.
2. **Formação Académica** — Instituição, Curso, Datas.
3. **Certificados**
4. **Competências (Skills)** — Design, Programação, Escrita, etc.
5. **Línguas** — com nível de fluência.
6. **Prémios** — se aplicável.
7. **Voluntariado**

---

## Tablet (768px – 1024px)

Igual ao Desktop — a timeline/blocos mantém-se sem ajustes significativos.

---

## Mobile (< 768px)

### Layout
As categorias empilham-se verticalmente. A leitura é linear, de cima para baixo, mantendo a mesma ordem do Desktop. Considerar acordeão/collapse por categoria se o conteúdo for extenso, para não sobrecarregar o scroll.

O botão de Download PDF mantém-se sempre acessível (fixo no topo ou repetido no final).

---

## Componentes Utilizados

| Componente | Estado nesta página | Spec detalhada |
|---|---|---|
| Dock | **Desktop/Tablet:** Menu Bar flutuante no topo (hide/show ao scroll). **Mobile:** FAB no canto inferior direito. | → `dock-core.md §2.2` e `§3.2` |
| Modal Contactos | Acessível via botão nº10 da dock (envelope). Substitui email exposto. | → `contact-core.md` |
| Definições | Acessível via botão nº9 da dock (engrenagem). | → `settings-core.md` |
