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
    { id: "mvno-switch", term: "알뜰런", description: "선택약정으로 개통한 뒤 알뜰폰으로 옮기는 방식이에요. 6개월 후에 옮기면 7개월째부터 알뜰폰 요금을 적용해요. 이동할 때 위약금과 유심 비용도 더해요." },
    { term: "추가지원금", description: "약정서에 적힌 기기값 할인이에요. 알뜰런을 하면 약정이 얼마나 남았는지에 따라 일부 또는 전액을 돌려줘야 할 수 있어요." },
    { term: "판매점 지원금", description: "판매점에서 별도로 할인해 주는 기기값이에요. 다른 지원금과 중복 입력하지 마세요. 판매점이 정한 유지 조건과 반환 여부는 별도로 확인하세요." },
];

export const faqItems = [
    {
        question: "휴대폰 요금 계산기는 어떤 비용까지 포함하나요?",
        answer: "기기값과 통신 요금, 부가서비스 요금을 더해요. 알뜰런에는 유심 비용과 선택약정·추가지원금 반환금도 포함해요. 각 구매 방식을 누르면 계산 내역을 볼 수 있어요.",
    },
    {
        question: "자급제와 선택약정 중 어느 쪽이 더 유리한가요?",
        answer: "자급제 구매가와 알뜰폰 월 요금을 먼저 넣고, 선택약정 쪽에는 판매점 지원금과 결합 할인을 반영해 보세요. 사용 기간을 바꾸면 순위가 달라질 수도 있어요.",
    },
    {
        question: "선택약정에 추가지원금을 받으면 무엇이 달라지나요?",
        answer: "‘선택약정 + 추가지원금’과 ‘선택약정 + 알뜰런’에서 추가지원금을 기기값에서 빼요. 알뜰런에는 해지 시 돌려줄 금액을 다시 더해요. 첫 요금제 유지 기간은 모두 입력한 값을 써요.",
    },
    {
        question: "6개월을 채우고 알뜰폰으로 옮겨도 위약금이 나오나요?",
        answer: "네. KT 24개월 약정에서는 180일을 채워도 해지 위약금이 남아요. 기존 통신사에서 요금제만 낮출 때 적용되는 차액정산금 면제 조건은 번호이동에 적용되지 않아요.",
    },
    {
        question: "알뜰런 손익분기점은 어떻게 계산하나요?",
        answer: "같은 지원금을 받고 통신사에 남을 때와 비교해요. 남은 통신 요금과 절약할 부가서비스 비용을 더하고 위약금과 유심비를 뺀 뒤 알뜰폰 사용 개월 수로 나눠요. 원 미만을 버린 값이 손해 없는 월 요금이에요. 이동 비용 회수 시점은 매달 요금 차이를 누적해 계산해요.",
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
            <section className="panel" id="repayment">
                <h2>알뜰런 위약금 계산 기준</h2>
                <p>KT 24개월 약정(730일)을 기준으로 추정해요. 180일까지는 누적 선택약정 할인액과 추가지원금을 전액 반환해요. 이후에는 두 금액에 각각 남은 약정일을 곱하고 550일로 나눠요. 약정 만료 후에는 위약금이 없어요.</p>
                <p>예를 들어 추가지원금 20만 원을 받고 12개월 뒤 옮기면 약 132,727원을 반환해요. 선택약정 할인반환금은 별도로 더해요. 결합 할인과 판매점 지원금은 반환 대상에서 제외해요.</p>
                <p>처음 6개월은 월 30일, 이후에는 1년을 365일로 환산해요. 비교 기간이 24개월을 넘으면 통신사 유지 시 같은 할인율이 이어진다고 가정해요. 요금제 변경 차액정산금은 포함하지 않아요. 실제 이동일과 약정 조건은 통신사에서 확인하세요.</p>
                <a className="text-link" href="https://shop.kt.com/smart/supportAmtList.do" target="_blank" rel="noopener noreferrer">KT 위약금 기준 확인하기 <ArrowRight size={16} /></a>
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
