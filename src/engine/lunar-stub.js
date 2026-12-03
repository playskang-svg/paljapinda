// 범위(1920~2028) 밖 절기 계산용 라이브러리 자리. 팔자핀다는 천문연 기준표 범위만 받으므로 실제로는 불리지 않는다.
export default { Solar: { fromYmdHms() { throw new Error('out_of_range'); } } };
