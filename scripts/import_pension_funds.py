"""Import an unfiltered 금융감독원 연금저축 비교공시 펀드/ETF workbook.

https://www.fss.or.kr/fss/lifeplan/goodsCmpr/list4.do?menuNo=201274&paramClassCd=3
Install openpyxl in a virtual environment, then run from the project root:
    python scripts/import_pension_funds.py 2026Q3 /path/to/download.xlsx
"""
import argparse
import csv
from pathlib import Path
import re

from openpyxl import load_workbook

OUTPUT = Path(__file__).resolve().parents[1] / 'data' / '100lifeplan_fund.csv'
LABELS = ['상품유형', '위험등급', '설정일', '판매여부', '순자산 총액',
          '1년', '3년', '5년', '7년', '10년', '누적 연평균 수익률', '연평균 수수료율', '상품 판매사']
HEADER = ['기준분기', '상품명', '자산운용사', *LABELS[:4], '순자산 총액(백만원)',
          *(f'{period} 연평균 수익률(%)' for period in LABELS[5:10]),
          '누적 연평균 수익률(%)', '총보수·비용비율(%)', '상품 판매사']


def read_funds(path, quarter):
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        sheet = book.active
        # The exported XLSX can declare A1 as its entire used range.
        sheet.reset_dimensions()
        rows = [[str(v).strip() if v is not None else '' for v in r]
                for r in sheet.iter_rows(values_only=True)]
    finally:
        book.close()

    if not re.fullmatch(r'\d{4}Q[1-4]', quarter):
        raise ValueError('분기는 2026Q3 형식으로 입력하세요.')
    label = f'{quarter[:4]}년 {quarter[-1]}분기'
    if len(rows) < 9 or len(rows[2]) < 14 or rows[2][13].lstrip("'") != label:
        raise ValueError('작성기준일이 요청한 분기와 다릅니다.')
    if rows[2][1] != '펀드/ETF' or rows[2][3] not in ('', '전체') or rows[2][5:12:2] != ['전체'] * 4:
        raise ValueError('펀드/ETF 전체 공시를 내려받으세요.')
    if set(rows[7][:2]) != {'자산운용사', '상품명'} or rows[7][2:15] != LABELS:
        raise ValueError('공시 열이 변경되었습니다.')
    count = re.fullmatch(r'총\s*([\d,]+)건', rows[5][0])
    data = [r[:15] for r in rows[8:] if any(r)]
    if not count or not data or len(data) != int(count[1].replace(',', '')):
        raise ValueError('공시 건수와 행 수가 일치하지 않습니다.')

    # 2026Q3 exports label the first two columns in the opposite order.
    managers = [i for i in (0, 1) if all('운용' in r[i] for r in data)]
    if len(managers) != 1:
        raise ValueError('자산운용사 열을 확인하세요.')
    seen = set()
    for n, row in enumerate(data, 9):
        manager = managers[0]
        row[:2] = [row[1 - manager], row[manager]]
        key = tuple(row[:2])
        if not row[0] or key in seen or row[5] not in ('판매', '중단'):
            raise ValueError(f'{n}행의 상품명, 중복 여부 또는 판매 상태를 확인하세요.')
        seen.add(key)
        row[6] = row[6].replace(',', '')
        if len(row) != 15 or not all(re.fullmatch(r'-|-?\d+(?:\.\d+)?', v) for v in row[7:14]):
            raise ValueError(f'{n}행의 수익률 또는 비용비율을 확인하세요.')
        if any('\n' in value or '\r' in value for value in row):
            raise ValueError(f'{n}행에 줄바꿈이 있습니다.')
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('quarter')
    parser.add_argument('file', type=Path)
    parser.add_argument('--output', type=Path, default=OUTPUT)
    args = parser.parse_args()
    funds = read_funds(args.file, args.quarter)
    temporary = args.output.with_suffix('.csv.tmp')
    with temporary.open('w', encoding='utf-8-sig', newline='') as file:
        writer = csv.writer(file, lineterminator='\n')
        writer.writerow(HEADER)
        writer.writerows([args.quarter, *row] for row in funds)
    temporary.replace(args.output)
    print(f'{args.quarter} · {len(funds):,}건 · {args.output}')


if __name__ == '__main__':
    main()
