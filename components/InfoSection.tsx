import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";

const guideCards = [
    {
        title: "기기값은 두 가지로 나눠 입력하세요",
        description: "출고가는 통신사에서 할인받기 전 금액이에요. 자급제 구매가는 온라인 쇼핑몰이나 제조사에서 직접 결제할 금액을 적어 주세요.",
    },
    {
        title: "견적서에서 할인과 유지 기간을 확인하세요",
        description: "공시지원금과 선택약정 조건을 따로 입력하세요. 첫 요금제를 몇 달 유지해야 하는지, 이후에 어떤 요금제를 쓸지가 중요해요. 해당하지 않는 항목은 0원으로 바꿔 주세요.",
    },
    {
        title: "같은 기간의 총비용으로 비교하세요",
        description: "기기값과 통신 요금, 부가서비스 등 기타 비용을 합산해요. 월평균은 이 합계를 사용 기간으로 나눈 값이라 실제 월 청구액과 다를 수 있어요.",
    },
];

export const termItems = [
    { term: "휴대폰 유지비", description: "이 계산기에서는 휴대폰을 사는 날부터 사용 기간이 끝날 때까지 드는 비용을 모두 더해요." },
    { term: "공시지원금", description: "통신사 약정 조건에 따라 기기값에서 한 번에 할인받는 금액이에요." },
    { term: "선택약정", description: "매월 통신 요금에서 일정 비율을 할인받는 방식이에요. 할인 전 월 요금과 할인율을 따로 입력하세요." },
    { term: "자급제", description: "통신사를 거치지 않고 기기만 따로 사는 방식이에요. 여기서는 첫 달부터 알뜰폰 요금제를 쓰는 경우로 계산해요." },
    { id: "mvno-switch", term: "알뜰런", description: "선택약정으로 개통한 뒤 알뜰폰으로 옮기는 방식이에요. 예를 들어 6개월 후에 옮기면 7개월째부터 알뜰폰 요금을 적용해요. 이동할 때 유심 비용과 예상 할인반환금도 더해요." },
    { term: "판매점 지원금", description: "판매점에서 별도로 할인해 주는 기기값이에요. 견적서상 다른 지원금에 이미 포함됐다면 중복으로 입력하지 마세요." },
];

export const faqItems = [
    {
        question: "휴대폰 요금 계산기는 어떤 비용까지 포함하나요?",
        answer: "기기값과 통신 요금, 부가서비스 요금을 더해요. 알뜰런에는 유심 비용과 예상 할인반환금도 포함해요. 각 구매 방식을 누르면 계산 내역을 볼 수 있어요.",
    },
    {
        question: "자급제와 선택약정 중 어느 쪽이 더 유리한가요?",
        answer: "자급제 구매가와 알뜰폰 월 요금을 먼저 넣고, 선택약정 쪽에는 판매점 지원금과 결합 할인을 반영해 보세요. 사용 기간을 바꾸면 순위가 달라질 수도 있어요.",
    },
    {
        question: "선택약정에 추가지원금을 받으면 무엇이 달라지나요?",
        answer: "이 계산기에서는 추가지원금을 기기값에서 빼고, 첫 요금제를 6개월 유지한다고 가정해요. 일반 선택약정과 알뜰런은 직접 입력한 유지 기간을 사용해요.",
    },
    {
        question: "알뜰런의 할인반환금은 어떻게 계산하나요?",
        answer: "알뜰폰으로 옮기기 전까지 받은 선택약정 할인액을 합산해요. 실제로 반환할 금액은 통신사와 약정 조건에 따라 다를 수 있어요.",
    },
    {
        question: "공시지원금을 받고 알뜰폰으로 옮길 때도 쓸 수 있나요?",
        answer: "공시지원금은 같은 통신사를 계속 쓰는 조건으로 비교해요. 공시지원금을 받고 중간에 옮기는 경우의 반환금은 계산에 포함되지 않아요.",
    },
    {
        question: "판매점 지원금은 왜 입력하나요?",
        answer: "판매점에서 할인한 만큼 실제 기기값이 줄기 때문이에요. 공시지원금과 선택약정 견적에 따라 금액이 다르면 각각 따로 적어 주세요.",
    },
];

export default function InfoSection() {
    return (
        <article className="guide" id="guide">
            <header className="page-heading">
                <h1>휴대폰 구매 가이드</h1>
                <Link href="/" className="text-link">비용 비교하기 <ArrowRight size={16} /></Link>
            </header>
            <section className="panel">
                <h2>견적서 읽는 순서</h2>
                <ol>
                    {guideCards.map(({ title, description }, i) => (
                        <li key={title}>
                            <span className="rank">{i + 1}</span>
                            <div><h3>{title}</h3><p>{description}</p></div>
                        </li>
                    ))}
                </ol>
                <Link href="/guided" className="primary-btn">단계별로 계산하기 <ArrowRight size={16} /></Link>
            </section>
            <section className="panel">
                <h2>자주 쓰는 용어</h2>
                <dl>
                    {termItems.map(({ id, term, description }) => (
                        <div key={term} id={id} tabIndex={id ? -1 : undefined}><dt>{term}</dt><dd>{description}</dd></div>
                    ))}
                </dl>
            </section>
            <section className="panel">
                <h2>자주 묻는 질문</h2>
                {faqItems.map(({ question, answer }) => (
                    <details key={question}>
                        <summary>{question}<ChevronDown size={19} /></summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </section>
        </article>
    );
}
