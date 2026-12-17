


function _dataset_업무행_일괄입력(sheetName) {

  const 입력셀이중배열 = new _dataset_c_입력셀이중배열();

  var sheet = _SHEET_APP.getSheetByName(sheetName);

  var dataListInfo = common_셀범위가져오기('데이터셋 목록', [1,'A'], [50,'K']);
  

  // 업무시트 목록
  var sheetInfos = [
    { sheetName: 'B-01', inputRow: 8,  datasetRow: 3, },
    { sheetName: 'H-02', inputRow: 9,  datasetRow: 3, },
    { sheetName: 'A-03', inputRow: 10, datasetRow: 3, },
    { sheetName: 'B-04', inputRow: 11, datasetRow: 3, },
    
    { sheetName: 'A-05', inputRow: 12, datasetRow: 3, },
    { sheetName: 'H-06', inputRow: 13, datasetRow: 3, },
    { sheetName: 'A-07', inputRow: 14, datasetRow: 3, },
    { sheetName: 'B-08', inputRow: 15, datasetRow: 3, },
    { sheetName: 'B-09', inputRow: 16, datasetRow: 6, },
    { sheetName: 'A-10', inputRow: 17, datasetRow: 3, },
    { sheetName: 'H-11', inputRow: 18, datasetRow: 3, },
    
    { sheetName: 'B-12', inputRow: 19, datasetRow: 3, },
    { sheetName: 'H-13', inputRow: 20, datasetRow: 3, },
    { sheetName: 'A-14', inputRow: 21, datasetRow: 3, },
    { sheetName: 'H-15', inputRow: 22, datasetRow: 3, }
  ];

  
  // 1. 단일입력
  for(var sheetInfo of sheetInfos) {
    var sheetData = common_셀범위가져오기(sheetInfo.sheetName, [1,'A'], [10,'J']);
    _dataset_업무행_입력(입력셀이중배열, sheetInfo.sheetName, sheetData, sheetInfo.inputRow, dataListInfo, sheetInfo.datasetRow);
  }

  
  // 3. 데이터 시트에 입력하기
  입력셀이중배열.flush(_SHEET['데이터셋 목록']);

  // 2. 총합계 입력
  var dataListInfo2 = common_셀범위가져오기('데이터셋 목록', [1,'A'], [50,'K']);
  _dataset_총합계_입력(dataListInfo2, 입력셀이중배열, 15);
  
  // 3. 데이터 시트에 입력하기
  입력셀이중배열.flush(_SHEET['데이터셋 목록']);
}


function _dataset_업무행_입력(inputObject, sheetName, sheetData, inputRow, dataListInfo, datasetRow) {
      
  var sheetType = sheetName[0]; // H 는 A,B 에 비해 1열 추가하여 작업할 것
  var addrCol = (sheetType === 'H')? 1:0;


  // NOTE: 2026-10-27 직접 그날 작업량 입력함. 자동입력에서 제외
  // 1. 작업수량: 검수기준 수량 10프로
  // var 작업수량 = Math.round(dataListInfo[inputRow-1][4]/10);
  // inputObject.addCell(inputRow, 'F', 작업수량);


  // 2. 작업예정수량: 데이터셋 시트에서 가져오기
  var 작업예정수량 = sheetData[0][3+addrCol];
  // inputObject.addCell(inputRow, 'G', 작업예정수량);

  // 3. 지표별 정확도: 데이터셋 시트에서 가져오기
  var 지표별_배열 =[];
  for(let i=0; i<datasetRow; i++) {
    지표별_배열.push(sheetData[1+i][4+addrCol]);
  }
  var 지표별 = dataset_processAndSave(지표별_배열);
  var 지표별_스타일 = dataset_getLowScoreStyles(지표별);
  
  if(sheetType === 'H') { // H 인경우

    var h_지표별 = common_formatToPercentage(sheetData[2][9]);
    // var h_지표별 = common_formatToPercentage(sheetData[2][9]);
    var h_지표별_스타일 = dataset_getLowScoreStyles(h_지표별);
    // 최종값 넣기
    
    inputObject.addCell(inputRow, 'J', h_지표별);
    
    // 지표별 넣기
    inputObject.addCell(inputRow, 'K', 지표별, 지표별_스타일);
    Logger.log(sheetName + ', ' + inputRow + ': ' + h_지표별 + ', ' + typeof h_지표별_스타일);
  }
  else {
    inputObject.addCell(inputRow, 'J', 지표별, 지표별_스타일);
  }
  
  

  
  // 4. 진척률: 평균
  var 진척률_배열 = [];
  for(let i=0; i<datasetRow; i++) {
    진척률_배열.push(sheetData[1+i][5+addrCol]);
  }
  var 진척률 = common_getAverage(진척률_배열);
  // inputObject.addCell(inputRow, 'I', 진척률);

  
  // 5. 작업현황: 진척률에서
  var 작업현황;
  if     (진척률 === 1 && 작업예정수량 !== '')  { 작업현황 = '완료';}
  else if(작업예정수량 === '') { 작업현황 = '예정';}
  else                  { 작업현황 = '진행중';}
  // inputObject.addCell(inputRow, 'H', 작업현황);
}

function _dataset_총합계_입력(dataListInfo2, 입력셀이중배열, rowCount) {
  // NOTE: 각 데이터는 해당 파라미터에서 찾는다 -> dataListInfo2 (실제수량, 검수기준수량), 입력셀이중배열 (그 외)
  var 실제수량 = 0;
  var 검수기준수량 = 0;
  var 작업수량 = 0;
  var 작업예정수량 = 0;
  var 작업현황 = { 완료: 0, 진행중: 0, 예정: 0, 전체: 0, 텍스트: '', };
  // var 진척률 = [];
  var 진척도99 = [];
  var 진척도10 = [];
  
  for (var i = 0; i < rowCount; i++) {
    // 실제수량 숫자 변환 및 빈값/NaN 예외 처리
    var raw실제수량 = dataListInfo2[7 + i][3];
    실제수량 += (raw실제수량 === "" || raw실제수량 === null || isNaN(raw실제수량)) ? 0 : Number(raw실제수량);

    // 검수기준수량 숫자 변환 및 빈값/NaN 예외 처리
    var raw검수기준수량 = dataListInfo2[7 + i][4];
    검수기준수량 += (raw검수기준수량 === "" || raw검수기준수량 === null || isNaN(raw검수기준수량)) ? 0 : Number(raw검수기준수량);

    // 작업수량 숫자 변환
    // NOTE: 2026-10-27 직접 그날 작업량 입력함. 자동입력에서 제외
    // 작업수량 += Number(입력셀이중배열.getCell(8 + i, "F") || 0);
    작업수량 += Number(dataListInfo2[7 + i][5] || 0);
    // Logger.log('총 작업수량: ' + dataListInfo2[7 + i][5])
    
    // 작업예정수량 빈 값 처리 및 숫자 변환
    // var raw예정수량 = 입력셀이중배열.getCell(8 + i, "G");
    var raw예정수량 = Number(dataListInfo2[7 + i][6] || 0);
    작업예정수량 += (raw예정수량 === "" || raw예정수량 === null || isNaN(raw예정수량)) ? 0 : Number(raw예정수량);
    
    작업현황.전체 += 1;
    // if (입력셀이중배열.getCell(8 + i, "H") === '완료') {
    //   작업현황.완료 += 1;
    // } else if (입력셀이중배열.getCell(8 + i, "H") === '진행중') {
    //   작업현황.진행중 += 1;
    // } else if (입력셀이중배열.getCell(8 + i, "H") === '예정') {
    //   작업현황.예정 += 1;
    // }
     if (dataListInfo2[7 + i][7] === '완료') {
      작업현황.완료 += 1;
    } else if (dataListInfo2[7 + i][7]  === '진행중') {
      작업현황.진행중 += 1;
    } else if (dataListInfo2[7 + i][7]  === '예정') {
      작업현황.예정 += 1;
    }

    // 진척률.push(입력셀이중배열.getCell(8 + i, "I"));
    // 99%진척도
    진척도99.push(Number(dataListInfo2[7 + i][7] || 0));
    
    // 10%진척도
    진척도10.push(Number(dataListInfo2[7 + i][8] || 0));

  }
  
  // 진척률 평균내기
  // var 진척률평균 = common_배열평균2(진척률) + '%';
  var 진척도99평균 = common_배열평균2(진척도99) + '%';
  var 진척도10평균 = common_배열평균2(진척도10) + '%';
  
  // 작업현황 텍스트 작성
  작업현황.텍스트 = 작업현황.완료 + '/' + 작업현황.전체;

  // 입력하기
  입력셀이중배열.addCell(4, 'D', 실제수량);
  입력셀이중배열.addCell(4, 'E', 검수기준수량);
  입력셀이중배열.addCell(4, 'F', 작업수량);
  입력셀이중배열.addCell(4, 'G', 작업예정수량);
  // 입력셀이중배열.addCell(4, 'H', 작업현황.텍스트);
  // 입력셀이중배열.addCell(4, 'I', 진척률평균);
  입력셀이중배열.addCell(4, 'H', 진척도99평균);
  입력셀이중배열.addCell(4, 'I', 진척도10평균);
}


/**
   * 전달받은 숫자 배열에 100을 곱하고 소수점 둘째 자리까지 포맷팅한 뒤,
   * "① 값 / ② 값 / ③ 값" 형식의 하나의 문자열로 반환하는 메서드
   * @param {Array<number>} targetCells - 숫자 배열 (예: [1.0, 1.2, 0.1131])
   * @return {string} 가공된 최종 문자열 (예: "① 100.00 / ② 120.00 / ③ 11.31")
   */
  function dataset_processAndSave(targetCells) {
    if (!Array.isArray(targetCells)) {
      Logger.log("오류: 파라미터는 숫자 배열이어야 합니다.");
      return "";
    }
    
    var formattedParts = [];
    var markers = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];
    
    // 전달받은 숫자 배열을 순회하며 번호 마커와 함께 조합
    for (var k = 0; k < targetCells.length; k++) {
      var val = targetCells[k];
      var percentVal = "0.00";
      
      if (typeof val === 'number' && !isNaN(val)) {
        percentVal = (val * 100).toFixed(2);
      } else if (val !== "" && val !== null) {
        var num = parseFloat(String(val).replace(/%/g, "").trim());
        if (!isNaN(num)) {
          percentVal = (num * 100).toFixed(2);
        } else {
          continue; // 숫자가 아니면 건너뜀
        }
      } else {
        continue;
      }
      
      // 번호 마커 지정 (10개를 초과할 경우 숫자로 대체 등 예외 처리 가능)
      var marker = markers[k] ? markers[k] : "(" + (k + 1) + ")";
      formattedParts.push(marker + " " + percentVal);
    }

    // " / " 구분자로 연결하여 반환
    return formattedParts.join(" / ");
  }

  /**
   * "① 99.67 / ② 99.33 / ③ 99.33" 형태의 문자열을 분석하여,
   * 95 이하인 숫자의 텍스트 구간(start, end)을 찾아 빨간색 스타일 객체 배열로 반환합니다.
   * @param {string} textResult - dataset_processAndSave의 결과 문자열
   * @return {Array} styles 배열 ([{start, end, color}, ...])
   */
  function dataset_getLowScoreStyles(textResult) {
    var styles = [];
    if (!textResult || typeof textResult !== 'string') {
      Logger.log('텍스트 : ' +  typeof textResult);
      return [{
            start: 0,
            end: textResult.length-1,
            color: '#000000' // 빨간색
          }];
    }

    // 정규식을 이용해 "① 99.67" 같은 패턴에서 번호 기호/공백과 숫자 부분을 분리하거나 
    // 전체 문자열 속에서 숫자와 그 위치를 정밀하게 파싱합니다.
    // 예시 패턴: "① 99.67" 또는 "99.67" 등 다양한 구조 대응
    
    // 전체 텍스트를 구성하는 각 항목("① 99.67")을 슬래시(/) 기준으로 분리
    var parts = textResult.split('/');
    var currentIndex = 0;

    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      // 슬래시 앞뒤 공백 및 구분자 길이를 계산하기 위한 전체 문자열 내 시작 위치 탐색
      var partStartIndex = textResult.indexOf(part, currentIndex);
      var partEndIndex = partStartIndex + part.length;
      currentIndex = partEndIndex;

      // 파트 내에서 숫자 추출 (예: "① 99.67" -> 숫자 "99.67" 추출)
      var match = part.match(/(\d+(\.\d+)?)/);
      if (match) {
        var numStr = match[1];
        var numVal = parseFloat(numStr);

        // 95 이하인 경우 스타일 대상 지정
        if (!isNaN(numVal) && numVal <= 95) {
          // 숫자만 빨간색으로 칠할지, 전체 파트를 칠할지에 따라 start/end 지정
          // 여기서는 정확히 '숫자'가 위치한 구간만 빨간색으로 지정하는 로직입니다.
          var numRelativeIdx = part.indexOf(numStr);
          var absoluteStart = partStartIndex + numRelativeIdx;
          var absoluteEnd = absoluteStart + numStr.length;

          styles.push({
            start: absoluteStart,
            end: absoluteEnd,
            color: '#ff0000' // 빨간색
          });
        }
      }
    }

    return styles;
  }

  
/**
 * 입력받은 점수(숫자 또는 "98.43", "① 98.43" 같은 문자열)에서 숫자를 추출하여
 * 95점 이상인지 여부를 판별합니다.
 * @param {string|number} input - 판별할 숫자 또는 텍스트
 * @return {boolean} 95 이상이면 true, 미만이면 false
 */
function dataset_isScoreAboveThreshold(input) {
  if (input === null || input === undefined) return false;
  var numVal = typeof input === 'number' ? input : NaN;
  
  if (isNaN(numVal) && typeof input === 'string') {
    var match = input.match(/(\d+(\.\d+)?)/);
    if (match) {
      numVal = parseFloat(match[1]);
    }
  }
  
  if (!isNaN(numVal)) {
    return numVal >= 95; // 95점 기준 이상 여부 판단
  }
  return false;
}

/**
 * 95점 이상인지 판단하는 함수(dataset_isScoreAboveThreshold)를 활용하여,
 * 95 미만인(기준 미달인) 점수의 구간을 찾아 빨간색 스타일 객체 배열을 반환합니다.
 * @param {string} textResult - 분석할 문자열
 * @return {Array} styles 배열 ([{start, end, color}, ...])
 */
function dataset_getLowScoreStylesWithHelper(textResult) {
  var styles = [];
  if (!textResult || typeof textResult !== 'string') return styles;

  var parts = textResult.split('/');
  var currentIndex = 0;
  
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i].trim();
    var partStartIndex = textResult.indexOf(part, currentIndex);
    var partEndIndex = partStartIndex + part.length;
    currentIndex = partEndIndex;

    var match = part.match(/(\d+(\.\d+)?)/);
    if (match) {
      var numStr = match[1];
      var numVal = parseFloat(numStr);
      
      // 판별 함수를 사용하거나 직접 비교할 때 95 미만인 경우에만 빨간색 적용
      // (98.59 같은 95 이상 점수는 이 조건에 걸리지 않아 빨간색이 칠해지지 않습니다)
      if (!isNaN(numVal) && numVal < 95) { 
        var numRelativeIdx = part.indexOf(numStr);
        var absoluteStart = partStartIndex + numRelativeIdx;
        var absoluteEnd = absoluteStart + numStr.length;
        
        styles.push({
          start: absoluteStart,
          end: absoluteEnd,
          color: '#ff0000' // 빨간색
        });
      }
    }
  }
  return styles;
}