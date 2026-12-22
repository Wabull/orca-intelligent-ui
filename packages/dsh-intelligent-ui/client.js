window.__ModuleLoader__.load({id:"dsh-intelligent-ui",factory:require=>{
const modules=Object.create(null)
const acorn=modules['./acorn.cjs']=(function(module,require){const exports=module.exports;
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.acorn = {}));
})(this, (function (exports) { 'use strict';

  // This file was generated. Do not modify manually!
  var astralIdentifierCodes = [509, 0, 227, 0, 150, 4, 294, 9, 1368, 2, 2, 1, 6, 3, 41, 2, 5, 0, 166, 1, 574, 3, 9, 9, 7, 9, 32, 4, 318, 1, 80, 3, 71, 10, 50, 3, 123, 2, 54, 14, 32, 10, 3, 1, 11, 3, 46, 10, 8, 0, 46, 9, 7, 2, 37, 13, 2, 9, 6, 1, 45, 0, 13, 2, 49, 13, 9, 3, 2, 11, 83, 11, 7, 0, 3, 0, 158, 11, 6, 9, 7, 3, 56, 1, 2, 6, 3, 1, 3, 2, 10, 0, 11, 1, 3, 6, 4, 4, 68, 8, 2, 0, 3, 0, 2, 3, 2, 4, 2, 0, 15, 1, 83, 17, 10, 9, 5, 0, 82, 19, 13, 9, 214, 6, 3, 8, 28, 1, 83, 16, 16, 9, 82, 12, 9, 9, 7, 19, 58, 14, 5, 9, 243, 14, 166, 9, 71, 5, 2, 1, 3, 3, 2, 0, 2, 1, 13, 9, 120, 6, 3, 6, 4, 0, 29, 9, 41, 6, 2, 3, 9, 0, 10, 10, 47, 15, 343, 9, 54, 7, 2, 7, 17, 9, 57, 21, 2, 13, 123, 5, 4, 0, 2, 1, 2, 6, 2, 0, 9, 9, 49, 4, 2, 1, 2, 4, 9, 9, 330, 3, 10, 1, 2, 0, 49, 6, 4, 4, 14, 10, 5350, 0, 7, 14, 11465, 27, 2343, 9, 87, 9, 39, 4, 60, 6, 26, 9, 535, 9, 470, 0, 2, 54, 8, 3, 82, 0, 12, 1, 19628, 1, 4178, 9, 519, 45, 3, 22, 543, 4, 4, 5, 9, 7, 3, 6, 31, 3, 149, 2, 1418, 49, 513, 54, 5, 49, 9, 0, 15, 0, 23, 4, 2, 14, 1361, 6, 2, 16, 3, 6, 2, 1, 2, 4, 101, 0, 161, 6, 10, 9, 357, 0, 62, 13, 499, 13, 245, 1, 2, 9, 726, 6, 110, 6, 6, 9, 4759, 9, 787719, 239];

  // This file was generated. Do not modify manually!
  var astralIdentifierStartCodes = [0, 11, 2, 25, 2, 18, 2, 1, 2, 14, 3, 13, 35, 122, 70, 52, 268, 28, 4, 48, 48, 31, 14, 29, 6, 37, 11, 29, 3, 35, 5, 7, 2, 4, 43, 157, 19, 35, 5, 35, 5, 39, 9, 51, 13, 10, 2, 14, 2, 6, 2, 1, 2, 10, 2, 14, 2, 6, 2, 1, 4, 51, 13, 310, 10, 21, 11, 7, 25, 5, 2, 41, 2, 8, 70, 5, 3, 0, 2, 43, 2, 1, 4, 0, 3, 22, 11, 22, 10, 30, 66, 18, 2, 1, 11, 21, 11, 25, 71, 55, 7, 1, 65, 0, 16, 3, 2, 2, 2, 28, 43, 28, 4, 28, 36, 7, 2, 27, 28, 53, 11, 21, 11, 18, 14, 17, 111, 72, 56, 50, 14, 50, 14, 35, 39, 27, 10, 22, 251, 41, 7, 1, 17, 2, 60, 28, 11, 0, 9, 21, 43, 17, 47, 20, 28, 22, 13, 52, 58, 1, 3, 0, 14, 44, 33, 24, 27, 35, 30, 0, 3, 0, 9, 34, 4, 0, 13, 47, 15, 3, 22, 0, 2, 0, 36, 17, 2, 24, 20, 1, 64, 6, 2, 0, 2, 3, 2, 14, 2, 9, 8, 46, 39, 7, 3, 1, 3, 21, 2, 6, 2, 1, 2, 4, 4, 0, 19, 0, 13, 4, 31, 9, 2, 0, 3, 0, 2, 37, 2, 0, 26, 0, 2, 0, 45, 52, 19, 3, 21, 2, 31, 47, 21, 1, 2, 0, 185, 46, 42, 3, 37, 47, 21, 0, 60, 42, 14, 0, 72, 26, 38, 6, 186, 43, 117, 63, 32, 7, 3, 0, 3, 7, 2, 1, 2, 23, 16, 0, 2, 0, 95, 7, 3, 38, 17, 0, 2, 0, 29, 0, 11, 39, 8, 0, 22, 0, 12, 45, 20, 0, 19, 72, 200, 32, 32, 8, 2, 36, 18, 0, 50, 29, 113, 6, 2, 1, 2, 37, 22, 0, 26, 5, 2, 1, 2, 31, 15, 0, 328, 18, 16, 0, 2, 12, 2, 33, 125, 0, 80, 921, 103, 110, 18, 195, 2637, 96, 16, 1071, 18, 5, 26, 3994, 6, 582, 6842, 29, 1763, 568, 8, 30, 18, 78, 18, 29, 19, 47, 17, 3, 32, 20, 6, 18, 433, 44, 212, 63, 129, 74, 6, 0, 67, 12, 65, 1, 2, 0, 29, 6135, 9, 1237, 42, 9, 8936, 3, 2, 6, 2, 1, 2, 290, 16, 0, 30, 2, 3, 0, 15, 3, 9, 395, 2309, 106, 6, 12, 4, 8, 8, 9, 5991, 84, 2, 70, 2, 1, 3, 0, 3, 1, 3, 3, 2, 11, 2, 0, 2, 6, 2, 64, 2, 3, 3, 7, 2, 6, 2, 27, 2, 3, 2, 4, 2, 0, 4, 6, 2, 339, 3, 24, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 30, 2, 24, 2, 7, 1845, 30, 7, 5, 262, 61, 147, 44, 11, 6, 17, 0, 322, 29, 19, 43, 485, 27, 229, 29, 3, 0, 496, 6, 2, 3, 2, 1, 2, 14, 2, 196, 60, 67, 8, 0, 1205, 3, 2, 26, 2, 1, 2, 0, 3, 0, 2, 9, 2, 3, 2, 0, 2, 0, 7, 0, 5, 0, 2, 0, 2, 0, 2, 2, 2, 1, 2, 0, 3, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2, 1, 2, 0, 3, 3, 2, 6, 2, 3, 2, 3, 2, 0, 2, 9, 2, 16, 6, 2, 2, 4, 2, 16, 4421, 42719, 33, 4153, 7, 221, 3, 5761, 15, 7472, 16, 621, 2467, 541, 1507, 4938, 6, 4191];

  // This file was generated. Do not modify manually!
  var nonASCIIidentifierChars = "\u200c\u200d\xb7\u0300-\u036f\u0387\u0483-\u0487\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0610-\u061a\u064b-\u0669\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7\u06e8\u06ea-\u06ed\u06f0-\u06f9\u0711\u0730-\u074a\u07a6-\u07b0\u07c0-\u07c9\u07eb-\u07f3\u07fd\u0816-\u0819\u081b-\u0823\u0825-\u0827\u0829-\u082d\u0859-\u085b\u0897-\u089f\u08ca-\u08e1\u08e3-\u0903\u093a-\u093c\u093e-\u094f\u0951-\u0957\u0962\u0963\u0966-\u096f\u0981-\u0983\u09bc\u09be-\u09c4\u09c7\u09c8\u09cb-\u09cd\u09d7\u09e2\u09e3\u09e6-\u09ef\u09fe\u0a01-\u0a03\u0a3c\u0a3e-\u0a42\u0a47\u0a48\u0a4b-\u0a4d\u0a51\u0a66-\u0a71\u0a75\u0a81-\u0a83\u0abc\u0abe-\u0ac5\u0ac7-\u0ac9\u0acb-\u0acd\u0ae2\u0ae3\u0ae6-\u0aef\u0afa-\u0aff\u0b01-\u0b03\u0b3c\u0b3e-\u0b44\u0b47\u0b48\u0b4b-\u0b4d\u0b55-\u0b57\u0b62\u0b63\u0b66-\u0b6f\u0b82\u0bbe-\u0bc2\u0bc6-\u0bc8\u0bca-\u0bcd\u0bd7\u0be6-\u0bef\u0c00-\u0c04\u0c3c\u0c3e-\u0c44\u0c46-\u0c48\u0c4a-\u0c4d\u0c55\u0c56\u0c62\u0c63\u0c66-\u0c6f\u0c81-\u0c83\u0cbc\u0cbe-\u0cc4\u0cc6-\u0cc8\u0cca-\u0ccd\u0cd5\u0cd6\u0ce2\u0ce3\u0ce6-\u0cef\u0cf3\u0d00-\u0d03\u0d3b\u0d3c\u0d3e-\u0d44\u0d46-\u0d48\u0d4a-\u0d4d\u0d57\u0d62\u0d63\u0d66-\u0d6f\u0d81-\u0d83\u0dca\u0dcf-\u0dd4\u0dd6\u0dd8-\u0ddf\u0de6-\u0def\u0df2\u0df3\u0e31\u0e34-\u0e3a\u0e47-\u0e4e\u0e50-\u0e59\u0eb1\u0eb4-\u0ebc\u0ec8-\u0ece\u0ed0-\u0ed9\u0f18\u0f19\u0f20-\u0f29\u0f35\u0f37\u0f39\u0f3e\u0f3f\u0f71-\u0f84\u0f86\u0f87\u0f8d-\u0f97\u0f99-\u0fbc\u0fc6\u102b-\u103e\u1040-\u1049\u1056-\u1059\u105e-\u1060\u1062-\u1064\u1067-\u106d\u1071-\u1074\u1082-\u108d\u108f-\u109d\u135d-\u135f\u1369-\u1371\u1712-\u1715\u1732-\u1734\u1752\u1753\u1772\u1773\u17b4-\u17d3\u17dd\u17e0-\u17e9\u180b-\u180d\u180f-\u1819\u18a9\u1920-\u192b\u1930-\u193b\u1946-\u194f\u19d0-\u19da\u1a17-\u1a1b\u1a55-\u1a5e\u1a60-\u1a7c\u1a7f-\u1a89\u1a90-\u1a99\u1ab0-\u1abd\u1abf-\u1ace\u1b00-\u1b04\u1b34-\u1b44\u1b50-\u1b59\u1b6b-\u1b73\u1b80-\u1b82\u1ba1-\u1bad\u1bb0-\u1bb9\u1be6-\u1bf3\u1c24-\u1c37\u1c40-\u1c49\u1c50-\u1c59\u1cd0-\u1cd2\u1cd4-\u1ce8\u1ced\u1cf4\u1cf7-\u1cf9\u1dc0-\u1dff\u200c\u200d\u203f\u2040\u2054\u20d0-\u20dc\u20e1\u20e5-\u20f0\u2cef-\u2cf1\u2d7f\u2de0-\u2dff\u302a-\u302f\u3099\u309a\u30fb\ua620-\ua629\ua66f\ua674-\ua67d\ua69e\ua69f\ua6f0\ua6f1\ua802\ua806\ua80b\ua823-\ua827\ua82c\ua880\ua881\ua8b4-\ua8c5\ua8d0-\ua8d9\ua8e0-\ua8f1\ua8ff-\ua909\ua926-\ua92d\ua947-\ua953\ua980-\ua983\ua9b3-\ua9c0\ua9d0-\ua9d9\ua9e5\ua9f0-\ua9f9\uaa29-\uaa36\uaa43\uaa4c\uaa4d\uaa50-\uaa59\uaa7b-\uaa7d\uaab0\uaab2-\uaab4\uaab7\uaab8\uaabe\uaabf\uaac1\uaaeb-\uaaef\uaaf5\uaaf6\uabe3-\uabea\uabec\uabed\uabf0-\uabf9\ufb1e\ufe00-\ufe0f\ufe20-\ufe2f\ufe33\ufe34\ufe4d-\ufe4f\uff10-\uff19\uff3f\uff65";

  // This file was generated. Do not modify manually!
  var nonASCIIidentifierStartChars = "\xaa\xb5\xba\xc0-\xd6\xd8-\xf6\xf8-\u02c1\u02c6-\u02d1\u02e0-\u02e4\u02ec\u02ee\u0370-\u0374\u0376\u0377\u037a-\u037d\u037f\u0386\u0388-\u038a\u038c\u038e-\u03a1\u03a3-\u03f5\u03f7-\u0481\u048a-\u052f\u0531-\u0556\u0559\u0560-\u0588\u05d0-\u05ea\u05ef-\u05f2\u0620-\u064a\u066e\u066f\u0671-\u06d3\u06d5\u06e5\u06e6\u06ee\u06ef\u06fa-\u06fc\u06ff\u0710\u0712-\u072f\u074d-\u07a5\u07b1\u07ca-\u07ea\u07f4\u07f5\u07fa\u0800-\u0815\u081a\u0824\u0828\u0840-\u0858\u0860-\u086a\u0870-\u0887\u0889-\u088e\u08a0-\u08c9\u0904-\u0939\u093d\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098c\u098f\u0990\u0993-\u09a8\u09aa-\u09b0\u09b2\u09b6-\u09b9\u09bd\u09ce\u09dc\u09dd\u09df-\u09e1\u09f0\u09f1\u09fc\u0a05-\u0a0a\u0a0f\u0a10\u0a13-\u0a28\u0a2a-\u0a30\u0a32\u0a33\u0a35\u0a36\u0a38\u0a39\u0a59-\u0a5c\u0a5e\u0a72-\u0a74\u0a85-\u0a8d\u0a8f-\u0a91\u0a93-\u0aa8\u0aaa-\u0ab0\u0ab2\u0ab3\u0ab5-\u0ab9\u0abd\u0ad0\u0ae0\u0ae1\u0af9\u0b05-\u0b0c\u0b0f\u0b10\u0b13-\u0b28\u0b2a-\u0b30\u0b32\u0b33\u0b35-\u0b39\u0b3d\u0b5c\u0b5d\u0b5f-\u0b61\u0b71\u0b83\u0b85-\u0b8a\u0b8e-\u0b90\u0b92-\u0b95\u0b99\u0b9a\u0b9c\u0b9e\u0b9f\u0ba3\u0ba4\u0ba8-\u0baa\u0bae-\u0bb9\u0bd0\u0c05-\u0c0c\u0c0e-\u0c10\u0c12-\u0c28\u0c2a-\u0c39\u0c3d\u0c58-\u0c5a\u0c5d\u0c60\u0c61\u0c80\u0c85-\u0c8c\u0c8e-\u0c90\u0c92-\u0ca8\u0caa-\u0cb3\u0cb5-\u0cb9\u0cbd\u0cdd\u0cde\u0ce0\u0ce1\u0cf1\u0cf2\u0d04-\u0d0c\u0d0e-\u0d10\u0d12-\u0d3a\u0d3d\u0d4e\u0d54-\u0d56\u0d5f-\u0d61\u0d7a-\u0d7f\u0d85-\u0d96\u0d9a-\u0db1\u0db3-\u0dbb\u0dbd\u0dc0-\u0dc6\u0e01-\u0e30\u0e32\u0e33\u0e40-\u0e46\u0e81\u0e82\u0e84\u0e86-\u0e8a\u0e8c-\u0ea3\u0ea5\u0ea7-\u0eb0\u0eb2\u0eb3\u0ebd\u0ec0-\u0ec4\u0ec6\u0edc-\u0edf\u0f00\u0f40-\u0f47\u0f49-\u0f6c\u0f88-\u0f8c\u1000-\u102a\u103f\u1050-\u1055\u105a-\u105d\u1061\u1065\u1066\u106e-\u1070\u1075-\u1081\u108e\u10a0-\u10c5\u10c7\u10cd\u10d0-\u10fa\u10fc-\u1248\u124a-\u124d\u1250-\u1256\u1258\u125a-\u125d\u1260-\u1288\u128a-\u128d\u1290-\u12b0\u12b2-\u12b5\u12b8-\u12be\u12c0\u12c2-\u12c5\u12c8-\u12d6\u12d8-\u1310\u1312-\u1315\u1318-\u135a\u1380-\u138f\u13a0-\u13f5\u13f8-\u13fd\u1401-\u166c\u166f-\u167f\u1681-\u169a\u16a0-\u16ea\u16ee-\u16f8\u1700-\u1711\u171f-\u1731\u1740-\u1751\u1760-\u176c\u176e-\u1770\u1780-\u17b3\u17d7\u17dc\u1820-\u1878\u1880-\u18a8\u18aa\u18b0-\u18f5\u1900-\u191e\u1950-\u196d\u1970-\u1974\u1980-\u19ab\u19b0-\u19c9\u1a00-\u1a16\u1a20-\u1a54\u1aa7\u1b05-\u1b33\u1b45-\u1b4c\u1b83-\u1ba0\u1bae\u1baf\u1bba-\u1be5\u1c00-\u1c23\u1c4d-\u1c4f\u1c5a-\u1c7d\u1c80-\u1c8a\u1c90-\u1cba\u1cbd-\u1cbf\u1ce9-\u1cec\u1cee-\u1cf3\u1cf5\u1cf6\u1cfa\u1d00-\u1dbf\u1e00-\u1f15\u1f18-\u1f1d\u1f20-\u1f45\u1f48-\u1f4d\u1f50-\u1f57\u1f59\u1f5b\u1f5d\u1f5f-\u1f7d\u1f80-\u1fb4\u1fb6-\u1fbc\u1fbe\u1fc2-\u1fc4\u1fc6-\u1fcc\u1fd0-\u1fd3\u1fd6-\u1fdb\u1fe0-\u1fec\u1ff2-\u1ff4\u1ff6-\u1ffc\u2071\u207f\u2090-\u209c\u2102\u2107\u210a-\u2113\u2115\u2118-\u211d\u2124\u2126\u2128\u212a-\u2139\u213c-\u213f\u2145-\u2149\u214e\u2160-\u2188\u2c00-\u2ce4\u2ceb-\u2cee\u2cf2\u2cf3\u2d00-\u2d25\u2d27\u2d2d\u2d30-\u2d67\u2d6f\u2d80-\u2d96\u2da0-\u2da6\u2da8-\u2dae\u2db0-\u2db6\u2db8-\u2dbe\u2dc0-\u2dc6\u2dc8-\u2dce\u2dd0-\u2dd6\u2dd8-\u2dde\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303c\u3041-\u3096\u309b-\u309f\u30a1-\u30fa\u30fc-\u30ff\u3105-\u312f\u3131-\u318e\u31a0-\u31bf\u31f0-\u31ff\u3400-\u4dbf\u4e00-\ua48c\ua4d0-\ua4fd\ua500-\ua60c\ua610-\ua61f\ua62a\ua62b\ua640-\ua66e\ua67f-\ua69d\ua6a0-\ua6ef\ua717-\ua71f\ua722-\ua788\ua78b-\ua7cd\ua7d0\ua7d1\ua7d3\ua7d5-\ua7dc\ua7f2-\ua801\ua803-\ua805\ua807-\ua80a\ua80c-\ua822\ua840-\ua873\ua882-\ua8b3\ua8f2-\ua8f7\ua8fb\ua8fd\ua8fe\ua90a-\ua925\ua930-\ua946\ua960-\ua97c\ua984-\ua9b2\ua9cf\ua9e0-\ua9e4\ua9e6-\ua9ef\ua9fa-\ua9fe\uaa00-\uaa28\uaa40-\uaa42\uaa44-\uaa4b\uaa60-\uaa76\uaa7a\uaa7e-\uaaaf\uaab1\uaab5\uaab6\uaab9-\uaabd\uaac0\uaac2\uaadb-\uaadd\uaae0-\uaaea\uaaf2-\uaaf4\uab01-\uab06\uab09-\uab0e\uab11-\uab16\uab20-\uab26\uab28-\uab2e\uab30-\uab5a\uab5c-\uab69\uab70-\uabe2\uac00-\ud7a3\ud7b0-\ud7c6\ud7cb-\ud7fb\uf900-\ufa6d\ufa70-\ufad9\ufb00-\ufb06\ufb13-\ufb17\ufb1d\ufb1f-\ufb28\ufb2a-\ufb36\ufb38-\ufb3c\ufb3e\ufb40\ufb41\ufb43\ufb44\ufb46-\ufbb1\ufbd3-\ufd3d\ufd50-\ufd8f\ufd92-\ufdc7\ufdf0-\ufdfb\ufe70-\ufe74\ufe76-\ufefc\uff21-\uff3a\uff41-\uff5a\uff66-\uffbe\uffc2-\uffc7\uffca-\uffcf\uffd2-\uffd7\uffda-\uffdc";

  // These are a run-length and offset encoded representation of the
  // >0xffff code points that are a valid part of identifiers. The
  // offset starts at 0x10000, and each pair of numbers represents an
  // offset to the next range, and then a size of the range.

  // Reserved word lists for various dialects of the language

  var reservedWords = {
    3: "abstract boolean byte char class double enum export extends final float goto implements import int interface long native package private protected public short static super synchronized throws transient volatile",
    5: "class enum extends super const export import",
    6: "enum",
    strict: "implements interface let package private protected public static yield",
    strictBind: "eval arguments"
  };

  // And the keywords

  var ecma5AndLessKeywords = "break case catch continue debugger default do else finally for function if return switch throw try var while with null true false instanceof typeof void delete new in this";

  var keywords$1 = {
    5: ecma5AndLessKeywords,
    "5module": ecma5AndLessKeywords + " export import",
    6: ecma5AndLessKeywords + " const class extends export import super"
  };

  var keywordRelationalOperator = /^in(stanceof)?$/;

  // ## Character categories

  var nonASCIIidentifierStart = new RegExp("[" + nonASCIIidentifierStartChars + "]");
  var nonASCIIidentifier = new RegExp("[" + nonASCIIidentifierStartChars + nonASCIIidentifierChars + "]");

  // This has a complexity linear to the value of the code. The
  // assumption is that looking up astral identifier characters is
  // rare.
  function isInAstralSet(code, set) {
    var pos = 0x10000;
    for (var i = 0; i < set.length; i += 2) {
      pos += set[i];
      if (pos > code) { return false }
      pos += set[i + 1];
      if (pos >= code) { return true }
    }
    return false
  }

  // Test whether a given character code starts an identifier.

  function isIdentifierStart(code, astral) {
    if (code < 65) { return code === 36 }
    if (code < 91) { return true }
    if (code < 97) { return code === 95 }
    if (code < 123) { return true }
    if (code <= 0xffff) { return code >= 0xaa && nonASCIIidentifierStart.test(String.fromCharCode(code)) }
    if (astral === false) { return false }
    return isInAstralSet(code, astralIdentifierStartCodes)
  }

  // Test whether a given character is part of an identifier.

  function isIdentifierChar(code, astral) {
    if (code < 48) { return code === 36 }
    if (code < 58) { return true }
    if (code < 65) { return false }
    if (code < 91) { return true }
    if (code < 97) { return code === 95 }
    if (code < 123) { return true }
    if (code <= 0xffff) { return code >= 0xaa && nonASCIIidentifier.test(String.fromCharCode(code)) }
    if (astral === false) { return false }
    return isInAstralSet(code, astralIdentifierStartCodes) || isInAstralSet(code, astralIdentifierCodes)
  }

  // ## Token types

  // The assignment of fine-grained, information-carrying type objects
  // allows the tokenizer to store the information it has about a
  // token in a way that is very cheap for the parser to look up.

  // All token type variables start with an underscore, to make them
  // easy to recognize.

  // The `beforeExpr` property is used to disambiguate between regular
  // expressions and divisions. It is set on all token types that can
  // be followed by an expression (thus, a slash after them would be a
  // regular expression).
  //
  // The `startsExpr` property is used to check if the token ends a
  // `yield` expression. It is set on all token types that either can
  // directly start an expression (like a quotation mark) or can
  // continue an expression (like the body of a string).
  //
  // `isLoop` marks a keyword as starting a loop, which is important
  // to know when parsing a label, in order to allow or disallow
  // continue jumps to that label.

  var TokenType = function TokenType(label, conf) {
    if ( conf === void 0 ) conf = {};

    this.label = label;
    this.keyword = conf.keyword;
    this.beforeExpr = !!conf.beforeExpr;
    this.startsExpr = !!conf.startsExpr;
    this.isLoop = !!conf.isLoop;
    this.isAssign = !!conf.isAssign;
    this.prefix = !!conf.prefix;
    this.postfix = !!conf.postfix;
    this.binop = conf.binop || null;
    this.updateContext = null;
  };

  function binop(name, prec) {
    return new TokenType(name, {beforeExpr: true, binop: prec})
  }
  var beforeExpr = {beforeExpr: true}, startsExpr = {startsExpr: true};

  // Map keyword names to token types.

  var keywords = {};

  // Succinct definitions of keyword token types
  function kw(name, options) {
    if ( options === void 0 ) options = {};

    options.keyword = name;
    return keywords[name] = new TokenType(name, options)
  }

  var types$1 = {
    num: new TokenType("num", startsExpr),
    regexp: new TokenType("regexp", startsExpr),
    string: new TokenType("string", startsExpr),
    name: new TokenType("name", startsExpr),
    privateId: new TokenType("privateId", startsExpr),
    eof: new TokenType("eof"),

    // Punctuation token types.
    bracketL: new TokenType("[", {beforeExpr: true, startsExpr: true}),
    bracketR: new TokenType("]"),
    braceL: new TokenType("{", {beforeExpr: true, startsExpr: true}),
    braceR: new TokenType("}"),
    parenL: new TokenType("(", {beforeExpr: true, startsExpr: true}),
    parenR: new TokenType(")"),
    comma: new TokenType(",", beforeExpr),
    semi: new TokenType(";", beforeExpr),
    colon: new TokenType(":", beforeExpr),
    dot: new TokenType("."),
    question: new TokenType("?", beforeExpr),
    questionDot: new TokenType("?."),
    arrow: new TokenType("=>", beforeExpr),
    template: new TokenType("template"),
    invalidTemplate: new TokenType("invalidTemplate"),
    ellipsis: new TokenType("...", beforeExpr),
    backQuote: new TokenType("`", startsExpr),
    dollarBraceL: new TokenType("${", {beforeExpr: true, startsExpr: true}),

    // Operators. These carry several kinds of properties to help the
    // parser use them properly (the presence of these properties is
    // what categorizes them as operators).
    //
    // `binop`, when present, specifies that this operator is a binary
    // operator, and will refer to its precedence.
    //
    // `prefix` and `postfix` mark the operator as a prefix or postfix
    // unary operator.
    //
    // `isAssign` marks all of `=`, `+=`, `-=` etcetera, which act as
    // binary operators with a very low precedence, that should result
    // in AssignmentExpression nodes.

    eq: new TokenType("=", {beforeExpr: true, isAssign: true}),
    assign: new TokenType("_=", {beforeExpr: true, isAssign: true}),
    incDec: new TokenType("++/--", {prefix: true, postfix: true, startsExpr: true}),
    prefix: new TokenType("!/~", {beforeExpr: true, prefix: true, startsExpr: true}),
    logicalOR: binop("||", 1),
    logicalAND: binop("&&", 2),
    bitwiseOR: binop("|", 3),
    bitwiseXOR: binop("^", 4),
    bitwiseAND: binop("&", 5),
    equality: binop("==/!=/===/!==", 6),
    relational: binop("</>/<=/>=", 7),
    bitShift: binop("<</>>/>>>", 8),
    plusMin: new TokenType("+/-", {beforeExpr: true, binop: 9, prefix: true, startsExpr: true}),
    modulo: binop("%", 10),
    star: binop("*", 10),
    slash: binop("/", 10),
    starstar: new TokenType("**", {beforeExpr: true}),
    coalesce: binop("??", 1),

    // Keyword token types.
    _break: kw("break"),
    _case: kw("case", beforeExpr),
    _catch: kw("catch"),
    _continue: kw("continue"),
    _debugger: kw("debugger"),
    _default: kw("default", beforeExpr),
    _do: kw("do", {isLoop: true, beforeExpr: true}),
    _else: kw("else", beforeExpr),
    _finally: kw("finally"),
    _for: kw("for", {isLoop: true}),
    _function: kw("function", startsExpr),
    _if: kw("if"),
    _return: kw("return", beforeExpr),
    _switch: kw("switch"),
    _throw: kw("throw", beforeExpr),
    _try: kw("try"),
    _var: kw("var"),
    _const: kw("const"),
    _while: kw("while", {isLoop: true}),
    _with: kw("with"),
    _new: kw("new", {beforeExpr: true, startsExpr: true}),
    _this: kw("this", startsExpr),
    _super: kw("super", startsExpr),
    _class: kw("class", startsExpr),
    _extends: kw("extends", beforeExpr),
    _export: kw("export"),
    _import: kw("import", startsExpr),
    _null: kw("null", startsExpr),
    _true: kw("true", startsExpr),
    _false: kw("false", startsExpr),
    _in: kw("in", {beforeExpr: true, binop: 7}),
    _instanceof: kw("instanceof", {beforeExpr: true, binop: 7}),
    _typeof: kw("typeof", {beforeExpr: true, prefix: true, startsExpr: true}),
    _void: kw("void", {beforeExpr: true, prefix: true, startsExpr: true}),
    _delete: kw("delete", {beforeExpr: true, prefix: true, startsExpr: true})
  };

  // Matches a whole line break (where CRLF is considered a single
  // line break). Used to count lines.

  var lineBreak = /\r\n?|\n|\u2028|\u2029/;
  var lineBreakG = new RegExp(lineBreak.source, "g");

  function isNewLine(code) {
    return code === 10 || code === 13 || code === 0x2028 || code === 0x2029
  }

  function nextLineBreak(code, from, end) {
    if ( end === void 0 ) end = code.length;

    for (var i = from; i < end; i++) {
      var next = code.charCodeAt(i);
      if (isNewLine(next))
        { return i < end - 1 && next === 13 && code.charCodeAt(i + 1) === 10 ? i + 2 : i + 1 }
    }
    return -1
  }

  var nonASCIIwhitespace = /[\u1680\u2000-\u200a\u202f\u205f\u3000\ufeff]/;

  var skipWhiteSpace = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/g;

  var ref = Object.prototype;
  var hasOwnProperty = ref.hasOwnProperty;
  var toString = ref.toString;

  var hasOwn = Object.hasOwn || (function (obj, propName) { return (
    hasOwnProperty.call(obj, propName)
  ); });

  var isArray = Array.isArray || (function (obj) { return (
    toString.call(obj) === "[object Array]"
  ); });

  var regexpCache = Object.create(null);

  function wordsRegexp(words) {
    return regexpCache[words] || (regexpCache[words] = new RegExp("^(?:" + words.replace(/ /g, "|") + ")$"))
  }

  function codePointToString(code) {
    // UTF-16 Decoding
    if (code <= 0xFFFF) { return String.fromCharCode(code) }
    code -= 0x10000;
    return String.fromCharCode((code >> 10) + 0xD800, (code & 1023) + 0xDC00)
  }

  var loneSurrogate = /(?:[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/;

  // These are used when `options.locations` is on, for the
  // `startLoc` and `endLoc` properties.

  var Position = function Position(line, col) {
    this.line = line;
    this.column = col;
  };

  Position.prototype.offset = function offset (n) {
    return new Position(this.line, this.column + n)
  };

  var SourceLocation = function SourceLocation(p, start, end) {
    this.start = start;
    this.end = end;
    if (p.sourceFile !== null) { this.source = p.sourceFile; }
  };

  // The `getLineInfo` function is mostly useful when the
  // `locations` option is off (for performance reasons) and you
  // want to find the line/column position for a given character
  // offset. `input` should be the code string that the offset refers
  // into.

  function getLineInfo(input, offset) {
    for (var line = 1, cur = 0;;) {
      var nextBreak = nextLineBreak(input, cur, offset);
      if (nextBreak < 0) { return new Position(line, offset - cur) }
      ++line;
      cur = nextBreak;
    }
  }

  // A second argument must be given to configure the parser process.
  // These options are recognized (only `ecmaVersion` is required):

  var defaultOptions = {
    // `ecmaVersion` indicates the ECMAScript version to parse. Must be
    // either 3, 5, 6 (or 2015), 7 (2016), 8 (2017), 9 (2018), 10
    // (2019), 11 (2020), 12 (2021), 13 (2022), 14 (2023), or `"latest"`
    // (the latest version the library supports). This influences
    // support for strict mode, the set of reserved words, and support
    // for new syntax features.
    ecmaVersion: null,
    // `sourceType` indicates the mode the code should be parsed in.
    // Can be either `"script"` or `"module"`. This influences global
    // strict mode and parsing of `import` and `export` declarations.
    sourceType: "script",
    // `onInsertedSemicolon` can be a callback that will be called when
    // a semicolon is automatically inserted. It will be passed the
    // position of the inserted semicolon as an offset, and if
    // `locations` is enabled, it is given the location as a `{line,
    // column}` object as second argument.
    onInsertedSemicolon: null,
    // `onTrailingComma` is similar to `onInsertedSemicolon`, but for
    // trailing commas.
    onTrailingComma: null,
    // By default, reserved words are only enforced if ecmaVersion >= 5.
    // Set `allowReserved` to a boolean value to explicitly turn this on
    // an off. When this option has the value "never", reserved words
    // and keywords can also not be used as property names.
    allowReserved: null,
    // When enabled, a return at the top level is not considered an
    // error.
    allowReturnOutsideFunction: false,
    // When enabled, import/export statements are not constrained to
    // appearing at the top of the program, and an import.meta expression
    // in a script isn't considered an error.
    allowImportExportEverywhere: false,
    // By default, await identifiers are allowed to appear at the top-level scope only if ecmaVersion >= 2022.
    // When enabled, await identifiers are allowed to appear at the top-level scope,
    // but they are still not allowed in non-async functions.
    allowAwaitOutsideFunction: null,
    // When enabled, super identifiers are not constrained to
    // appearing in methods and do not raise an error when they appear elsewhere.
    allowSuperOutsideMethod: null,
    // When enabled, hashbang directive in the beginning of file is
    // allowed and treated as a line comment. Enabled by default when
    // `ecmaVersion` >= 2023.
    allowHashBang: false,
    // By default, the parser will verify that private properties are
    // only used in places where they are valid and have been declared.
    // Set this to false to turn such checks off.
    checkPrivateFields: true,
    // When `locations` is on, `loc` properties holding objects with
    // `start` and `end` properties in `{line, column}` form (with
    // line being 1-based and column 0-based) will be attached to the
    // nodes.
    locations: false,
    // A function can be passed as `onToken` option, which will
    // cause Acorn to call that function with object in the same
    // format as tokens returned from `tokenizer().getToken()`. Note
    // that you are not allowed to call the parser from the
    // callback—that will corrupt its internal state.
    onToken: null,
    // A function can be passed as `onComment` option, which will
    // cause Acorn to call that function with `(block, text, start,
    // end)` parameters whenever a comment is skipped. `block` is a
    // boolean indicating whether this is a block (`/* */`) comment,
    // `text` is the content of the comment, and `start` and `end` are
    // character offsets that denote the start and end of the comment.
    // When the `locations` option is on, two more parameters are
    // passed, the full `{line, column}` locations of the start and
    // end of the comments. Note that you are not allowed to call the
    // parser from the callback—that will corrupt its internal state.
    // When this option has an array as value, objects representing the
    // comments are pushed to it.
    onComment: null,
    // Nodes have their start and end characters offsets recorded in
    // `start` and `end` properties (directly on the node, rather than
    // the `loc` object, which holds line/column data. To also add a
    // [semi-standardized][range] `range` property holding a `[start,
    // end]` array with the same numbers, set the `ranges` option to
    // `true`.
    //
    // [range]: https://bugzilla.mozilla.org/show_bug.cgi?id=745678
    ranges: false,
    // It is possible to parse multiple files into a single AST by
    // passing the tree produced by parsing the first file as
    // `program` option in subsequent parses. This will add the
    // toplevel forms of the parsed file to the `Program` (top) node
    // of an existing parse tree.
    program: null,
    // When `locations` is on, you can pass this to record the source
    // file in every node's `loc` object.
    sourceFile: null,
    // This value, if given, is stored in every node, whether
    // `locations` is on or off.
    directSourceFile: null,
    // When enabled, parenthesized expressions are represented by
    // (non-standard) ParenthesizedExpression nodes
    preserveParens: false
  };

  // Interpret and default an options object

  var warnedAboutEcmaVersion = false;

  function getOptions(opts) {
    var options = {};

    for (var opt in defaultOptions)
      { options[opt] = opts && hasOwn(opts, opt) ? opts[opt] : defaultOptions[opt]; }

    if (options.ecmaVersion === "latest") {
      options.ecmaVersion = 1e8;
    } else if (options.ecmaVersion == null) {
      if (!warnedAboutEcmaVersion && typeof console === "object" && console.warn) {
        warnedAboutEcmaVersion = true;
        console.warn("Since Acorn 8.0.0, options.ecmaVersion is required.\nDefaulting to 2020, but this will stop working in the future.");
      }
      options.ecmaVersion = 11;
    } else if (options.ecmaVersion >= 2015) {
      options.ecmaVersion -= 2009;
    }

    if (options.allowReserved == null)
      { options.allowReserved = options.ecmaVersion < 5; }

    if (!opts || opts.allowHashBang == null)
      { options.allowHashBang = options.ecmaVersion >= 14; }

    if (isArray(options.onToken)) {
      var tokens = options.onToken;
      options.onToken = function (token) { return tokens.push(token); };
    }
    if (isArray(options.onComment))
      { options.onComment = pushComment(options, options.onComment); }

    return options
  }

  function pushComment(options, array) {
    return function(block, text, start, end, startLoc, endLoc) {
      var comment = {
        type: block ? "Block" : "Line",
        value: text,
        start: start,
        end: end
      };
      if (options.locations)
        { comment.loc = new SourceLocation(this, startLoc, endLoc); }
      if (options.ranges)
        { comment.range = [start, end]; }
      array.push(comment);
    }
  }

  // Each scope gets a bitset that may contain these flags
  var
      SCOPE_TOP = 1,
      SCOPE_FUNCTION = 2,
      SCOPE_ASYNC = 4,
      SCOPE_GENERATOR = 8,
      SCOPE_ARROW = 16,
      SCOPE_SIMPLE_CATCH = 32,
      SCOPE_SUPER = 64,
      SCOPE_DIRECT_SUPER = 128,
      SCOPE_CLASS_STATIC_BLOCK = 256,
      SCOPE_CLASS_FIELD_INIT = 512,
      SCOPE_VAR = SCOPE_TOP | SCOPE_FUNCTION | SCOPE_CLASS_STATIC_BLOCK;

  function functionFlags(async, generator) {
    return SCOPE_FUNCTION | (async ? SCOPE_ASYNC : 0) | (generator ? SCOPE_GENERATOR : 0)
  }

  // Used in checkLVal* and declareName to determine the type of a binding
  var
      BIND_NONE = 0, // Not a binding
      BIND_VAR = 1, // Var-style binding
      BIND_LEXICAL = 2, // Let- or const-style binding
      BIND_FUNCTION = 3, // Function declaration
      BIND_SIMPLE_CATCH = 4, // Simple (identifier pattern) catch binding
      BIND_OUTSIDE = 5; // Special case for function names as bound inside the function

  var Parser = function Parser(options, input, startPos) {
    this.options = options = getOptions(options);
    this.sourceFile = options.sourceFile;
    this.keywords = wordsRegexp(keywords$1[options.ecmaVersion >= 6 ? 6 : options.sourceType === "module" ? "5module" : 5]);
    var reserved = "";
    if (options.allowReserved !== true) {
      reserved = reservedWords[options.ecmaVersion >= 6 ? 6 : options.ecmaVersion === 5 ? 5 : 3];
      if (options.sourceType === "module") { reserved += " await"; }
    }
    this.reservedWords = wordsRegexp(reserved);
    var reservedStrict = (reserved ? reserved + " " : "") + reservedWords.strict;
    this.reservedWordsStrict = wordsRegexp(reservedStrict);
    this.reservedWordsStrictBind = wordsRegexp(reservedStrict + " " + reservedWords.strictBind);
    this.input = String(input);

    // Used to signal to callers of `readWord1` whether the word
    // contained any escape sequences. This is needed because words with
    // escape sequences must not be interpreted as keywords.
    this.containsEsc = false;

    // Set up token state

    // The current position of the tokenizer in the input.
    if (startPos) {
      this.pos = startPos;
      this.lineStart = this.input.lastIndexOf("\n", startPos - 1) + 1;
      this.curLine = this.input.slice(0, this.lineStart).split(lineBreak).length;
    } else {
      this.pos = this.lineStart = 0;
      this.curLine = 1;
    }

    // Properties of the current token:
    // Its type
    this.type = types$1.eof;
    // For tokens that include more information than their type, the value
    this.value = null;
    // Its start and end offset
    this.start = this.end = this.pos;
    // And, if locations are used, the {line, column} object
    // corresponding to those offsets
    this.startLoc = this.endLoc = this.curPosition();

    // Position information for the previous token
    this.lastTokEndLoc = this.lastTokStartLoc = null;
    this.lastTokStart = this.lastTokEnd = this.pos;

    // The context stack is used to superficially track syntactic
    // context to predict whether a regular expression is allowed in a
    // given position.
    this.context = this.initialContext();
    this.exprAllowed = true;

    // Figure out if it's a module code.
    this.inModule = options.sourceType === "module";
    this.strict = this.inModule || this.strictDirective(this.pos);

    // Used to signify the start of a potential arrow function
    this.potentialArrowAt = -1;
    this.potentialArrowInForAwait = false;

    // Positions to delayed-check that yield/await does not exist in default parameters.
    this.yieldPos = this.awaitPos = this.awaitIdentPos = 0;
    // Labels in scope.
    this.labels = [];
    // Thus-far undefined exports.
    this.undefinedExports = Object.create(null);

    // If enabled, skip leading hashbang line.
    if (this.pos === 0 && options.allowHashBang && this.input.slice(0, 2) === "#!")
      { this.skipLineComment(2); }

    // Scope tracking for duplicate variable names (see scope.js)
    this.scopeStack = [];
    this.enterScope(SCOPE_TOP);

    // For RegExp validation
    this.regexpState = null;

    // The stack of private names.
    // Each element has two properties: 'declared' and 'used'.
    // When it exited from the outermost class definition, all used private names must be declared.
    this.privateNameStack = [];
  };

  var prototypeAccessors = { inFunction: { configurable: true },inGenerator: { configurable: true },inAsync: { configurable: true },canAwait: { configurable: true },allowSuper: { configurable: true },allowDirectSuper: { configurable: true },treatFunctionsAsVar: { configurable: true },allowNewDotTarget: { configurable: true },inClassStaticBlock: { configurable: true } };

  Parser.prototype.parse = function parse () {
    var node = this.options.program || this.startNode();
    this.nextToken();
    return this.parseTopLevel(node)
  };

  prototypeAccessors.inFunction.get = function () { return (this.currentVarScope().flags & SCOPE_FUNCTION) > 0 };

  prototypeAccessors.inGenerator.get = function () { return (this.currentVarScope().flags & SCOPE_GENERATOR) > 0 };

  prototypeAccessors.inAsync.get = function () { return (this.currentVarScope().flags & SCOPE_ASYNC) > 0 };

  prototypeAccessors.canAwait.get = function () {
    for (var i = this.scopeStack.length - 1; i >= 0; i--) {
      var ref = this.scopeStack[i];
        var flags = ref.flags;
      if (flags & (SCOPE_CLASS_STATIC_BLOCK | SCOPE_CLASS_FIELD_INIT)) { return false }
      if (flags & SCOPE_FUNCTION) { return (flags & SCOPE_ASYNC) > 0 }
    }
    return (this.inModule && this.options.ecmaVersion >= 13) || this.options.allowAwaitOutsideFunction
  };

  prototypeAccessors.allowSuper.get = function () {
    var ref = this.currentThisScope();
      var flags = ref.flags;
    return (flags & SCOPE_SUPER) > 0 || this.options.allowSuperOutsideMethod
  };

  prototypeAccessors.allowDirectSuper.get = function () { return (this.currentThisScope().flags & SCOPE_DIRECT_SUPER) > 0 };

  prototypeAccessors.treatFunctionsAsVar.get = function () { return this.treatFunctionsAsVarInScope(this.currentScope()) };

  prototypeAccessors.allowNewDotTarget.get = function () {
    for (var i = this.scopeStack.length - 1; i >= 0; i--) {
      var ref = this.scopeStack[i];
        var flags = ref.flags;
      if (flags & (SCOPE_CLASS_STATIC_BLOCK | SCOPE_CLASS_FIELD_INIT) ||
          ((flags & SCOPE_FUNCTION) && !(flags & SCOPE_ARROW))) { return true }
    }
    return false
  };

  prototypeAccessors.inClassStaticBlock.get = function () {
    return (this.currentVarScope().flags & SCOPE_CLASS_STATIC_BLOCK) > 0
  };

  Parser.extend = function extend () {
      var plugins = [], len = arguments.length;
      while ( len-- ) plugins[ len ] = arguments[ len ];

    var cls = this;
    for (var i = 0; i < plugins.length; i++) { cls = plugins[i](cls); }
    return cls
  };

  Parser.parse = function parse (input, options) {
    return new this(options, input).parse()
  };

  Parser.parseExpressionAt = function parseExpressionAt (input, pos, options) {
    var parser = new this(options, input, pos);
    parser.nextToken();
    return parser.parseExpression()
  };

  Parser.tokenizer = function tokenizer (input, options) {
    return new this(options, input)
  };

  Object.defineProperties( Parser.prototype, prototypeAccessors );

  var pp$9 = Parser.prototype;

  // ## Parser utilities

  var literal = /^(?:'((?:\\[^]|[^'\\])*?)'|"((?:\\[^]|[^"\\])*?)")/;
  pp$9.strictDirective = function(start) {
    if (this.options.ecmaVersion < 5) { return false }
    for (;;) {
      // Try to find string literal.
      skipWhiteSpace.lastIndex = start;
      start += skipWhiteSpace.exec(this.input)[0].length;
      var match = literal.exec(this.input.slice(start));
      if (!match) { return false }
      if ((match[1] || match[2]) === "use strict") {
        skipWhiteSpace.lastIndex = start + match[0].length;
        var spaceAfter = skipWhiteSpace.exec(this.input), end = spaceAfter.index + spaceAfter[0].length;
        var next = this.input.charAt(end);
        return next === ";" || next === "}" ||
          (lineBreak.test(spaceAfter[0]) &&
           !(/[(`.[+\-/*%<>=,?^&]/.test(next) || next === "!" && this.input.charAt(end + 1) === "="))
      }
      start += match[0].length;

      // Skip semicolon, if any.
      skipWhiteSpace.lastIndex = start;
      start += skipWhiteSpace.exec(this.input)[0].length;
      if (this.input[start] === ";")
        { start++; }
    }
  };

  // Predicate that tests whether the next token is of the given
  // type, and if yes, consumes it as a side effect.

  pp$9.eat = function(type) {
    if (this.type === type) {
      this.next();
      return true
    } else {
      return false
    }
  };

  // Tests whether parsed token is a contextual keyword.

  pp$9.isContextual = function(name) {
    return this.type === types$1.name && this.value === name && !this.containsEsc
  };

  // Consumes contextual keyword if possible.

  pp$9.eatContextual = function(name) {
    if (!this.isContextual(name)) { return false }
    this.next();
    return true
  };

  // Asserts that following token is given contextual keyword.

  pp$9.expectContextual = function(name) {
    if (!this.eatContextual(name)) { this.unexpected(); }
  };

  // Test whether a semicolon can be inserted at the current position.

  pp$9.canInsertSemicolon = function() {
    return this.type === types$1.eof ||
      this.type === types$1.braceR ||
      lineBreak.test(this.input.slice(this.lastTokEnd, this.start))
  };

  pp$9.insertSemicolon = function() {
    if (this.canInsertSemicolon()) {
      if (this.options.onInsertedSemicolon)
        { this.options.onInsertedSemicolon(this.lastTokEnd, this.lastTokEndLoc); }
      return true
    }
  };

  // Consume a semicolon, or, failing that, see if we are allowed to
  // pretend that there is a semicolon at this position.

  pp$9.semicolon = function() {
    if (!this.eat(types$1.semi) && !this.insertSemicolon()) { this.unexpected(); }
  };

  pp$9.afterTrailingComma = function(tokType, notNext) {
    if (this.type === tokType) {
      if (this.options.onTrailingComma)
        { this.options.onTrailingComma(this.lastTokStart, this.lastTokStartLoc); }
      if (!notNext)
        { this.next(); }
      return true
    }
  };

  // Expect a token of a given type. If found, consume it, otherwise,
  // raise an unexpected token error.

  pp$9.expect = function(type) {
    this.eat(type) || this.unexpected();
  };

  // Raise an unexpected token error.

  pp$9.unexpected = function(pos) {
    this.raise(pos != null ? pos : this.start, "Unexpected token");
  };

  var DestructuringErrors = function DestructuringErrors() {
    this.shorthandAssign =
    this.trailingComma =
    this.parenthesizedAssign =
    this.parenthesizedBind =
    this.doubleProto =
      -1;
  };

  pp$9.checkPatternErrors = function(refDestructuringErrors, isAssign) {
    if (!refDestructuringErrors) { return }
    if (refDestructuringErrors.trailingComma > -1)
      { this.raiseRecoverable(refDestructuringErrors.trailingComma, "Comma is not permitted after the rest element"); }
    var parens = isAssign ? refDestructuringErrors.parenthesizedAssign : refDestructuringErrors.parenthesizedBind;
    if (parens > -1) { this.raiseRecoverable(parens, isAssign ? "Assigning to rvalue" : "Parenthesized pattern"); }
  };

  pp$9.checkExpressionErrors = function(refDestructuringErrors, andThrow) {
    if (!refDestructuringErrors) { return false }
    var shorthandAssign = refDestructuringErrors.shorthandAssign;
    var doubleProto = refDestructuringErrors.doubleProto;
    if (!andThrow) { return shorthandAssign >= 0 || doubleProto >= 0 }
    if (shorthandAssign >= 0)
      { this.raise(shorthandAssign, "Shorthand property assignments are valid only in destructuring patterns"); }
    if (doubleProto >= 0)
      { this.raiseRecoverable(doubleProto, "Redefinition of __proto__ property"); }
  };

  pp$9.checkYieldAwaitInDefaultParams = function() {
    if (this.yieldPos && (!this.awaitPos || this.yieldPos < this.awaitPos))
      { this.raise(this.yieldPos, "Yield expression cannot be a default value"); }
    if (this.awaitPos)
      { this.raise(this.awaitPos, "Await expression cannot be a default value"); }
  };

  pp$9.isSimpleAssignTarget = function(expr) {
    if (expr.type === "ParenthesizedExpression")
      { return this.isSimpleAssignTarget(expr.expression) }
    return expr.type === "Identifier" || expr.type === "MemberExpression"
  };

  var pp$8 = Parser.prototype;

  // ### Statement parsing

  // Parse a program. Initializes the parser, reads any number of
  // statements, and wraps them in a Program node.  Optionally takes a
  // `program` argument.  If present, the statements will be appended
  // to its body instead of creating a new node.

  pp$8.parseTopLevel = function(node) {
    var exports = Object.create(null);
    if (!node.body) { node.body = []; }
    while (this.type !== types$1.eof) {
      var stmt = this.parseStatement(null, true, exports);
      node.body.push(stmt);
    }
    if (this.inModule)
      { for (var i = 0, list = Object.keys(this.undefinedExports); i < list.length; i += 1)
        {
          var name = list[i];

          this.raiseRecoverable(this.undefinedExports[name].start, ("Export '" + name + "' is not defined"));
        } }
    this.adaptDirectivePrologue(node.body);
    this.next();
    node.sourceType = this.options.sourceType;
    return this.finishNode(node, "Program")
  };

  var loopLabel = {kind: "loop"}, switchLabel = {kind: "switch"};

  pp$8.isLet = function(context) {
    if (this.options.ecmaVersion < 6 || !this.isContextual("let")) { return false }
    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length, nextCh = this.input.charCodeAt(next);
    // For ambiguous cases, determine if a LexicalDeclaration (or only a
    // Statement) is allowed here. If context is not empty then only a Statement
    // is allowed. However, `let [` is an explicit negative lookahead for
    // ExpressionStatement, so special-case it first.
    if (nextCh === 91 || nextCh === 92) { return true } // '[', '\'
    if (context) { return false }

    if (nextCh === 123 || nextCh > 0xd7ff && nextCh < 0xdc00) { return true } // '{', astral
    if (isIdentifierStart(nextCh, true)) {
      var pos = next + 1;
      while (isIdentifierChar(nextCh = this.input.charCodeAt(pos), true)) { ++pos; }
      if (nextCh === 92 || nextCh > 0xd7ff && nextCh < 0xdc00) { return true }
      var ident = this.input.slice(next, pos);
      if (!keywordRelationalOperator.test(ident)) { return true }
    }
    return false
  };

  // check 'async [no LineTerminator here] function'
  // - 'async /*foo*/ function' is OK.
  // - 'async /*\n*/ function' is invalid.
  pp$8.isAsyncFunction = function() {
    if (this.options.ecmaVersion < 8 || !this.isContextual("async"))
      { return false }

    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length, after;
    return !lineBreak.test(this.input.slice(this.pos, next)) &&
      this.input.slice(next, next + 8) === "function" &&
      (next + 8 === this.input.length ||
       !(isIdentifierChar(after = this.input.charCodeAt(next + 8)) || after > 0xd7ff && after < 0xdc00))
  };

  pp$8.isUsingKeyword = function(isAwaitUsing, isFor) {
    if (this.options.ecmaVersion < 17 || !this.isContextual(isAwaitUsing ? "await" : "using"))
      { return false }

    skipWhiteSpace.lastIndex = this.pos;
    var skip = skipWhiteSpace.exec(this.input);
    var next = this.pos + skip[0].length;

    if (lineBreak.test(this.input.slice(this.pos, next))) { return false }

    if (isAwaitUsing) {
      var awaitEndPos = next + 5 /* await */, after;
      if (this.input.slice(next, awaitEndPos) !== "using" ||
        awaitEndPos === this.input.length ||
        isIdentifierChar(after = this.input.charCodeAt(awaitEndPos)) ||
        (after > 0xd7ff && after < 0xdc00)
      ) { return false }

      skipWhiteSpace.lastIndex = awaitEndPos;
      var skipAfterUsing = skipWhiteSpace.exec(this.input);
      if (skipAfterUsing && lineBreak.test(this.input.slice(awaitEndPos, awaitEndPos + skipAfterUsing[0].length))) { return false }
    }

    if (isFor) {
      var ofEndPos = next + 2 /* of */, after$1;
      if (this.input.slice(next, ofEndPos) === "of") {
        if (ofEndPos === this.input.length ||
          (!isIdentifierChar(after$1 = this.input.charCodeAt(ofEndPos)) && !(after$1 > 0xd7ff && after$1 < 0xdc00))) { return false }
      }
    }

    var ch = this.input.charCodeAt(next);
    return isIdentifierStart(ch, true) || ch === 92 // '\'
  };

  pp$8.isAwaitUsing = function(isFor) {
    return this.isUsingKeyword(true, isFor)
  };

  pp$8.isUsing = function(isFor) {
    return this.isUsingKeyword(false, isFor)
  };

  // Parse a single statement.
  //
  // If expecting a statement and finding a slash operator, parse a
  // regular expression literal. This is to handle cases like
  // `if (foo) /blah/.exec(foo)`, where looking at the previous token
  // does not help.

  pp$8.parseStatement = function(context, topLevel, exports) {
    var starttype = this.type, node = this.startNode(), kind;

    if (this.isLet(context)) {
      starttype = types$1._var;
      kind = "let";
    }

    // Most types of statements are recognized by the keyword they
    // start with. Many are trivial to parse, some require a bit of
    // complexity.

    switch (starttype) {
    case types$1._break: case types$1._continue: return this.parseBreakContinueStatement(node, starttype.keyword)
    case types$1._debugger: return this.parseDebuggerStatement(node)
    case types$1._do: return this.parseDoStatement(node)
    case types$1._for: return this.parseForStatement(node)
    case types$1._function:
      // Function as sole body of either an if statement or a labeled statement
      // works, but not when it is part of a labeled statement that is the sole
      // body of an if statement.
      if ((context && (this.strict || context !== "if" && context !== "label")) && this.options.ecmaVersion >= 6) { this.unexpected(); }
      return this.parseFunctionStatement(node, false, !context)
    case types$1._class:
      if (context) { this.unexpected(); }
      return this.parseClass(node, true)
    case types$1._if: return this.parseIfStatement(node)
    case types$1._return: return this.parseReturnStatement(node)
    case types$1._switch: return this.parseSwitchStatement(node)
    case types$1._throw: return this.parseThrowStatement(node)
    case types$1._try: return this.parseTryStatement(node)
    case types$1._const: case types$1._var:
      kind = kind || this.value;
      if (context && kind !== "var") { this.unexpected(); }
      return this.parseVarStatement(node, kind)
    case types$1._while: return this.parseWhileStatement(node)
    case types$1._with: return this.parseWithStatement(node)
    case types$1.braceL: return this.parseBlock(true, node)
    case types$1.semi: return this.parseEmptyStatement(node)
    case types$1._export:
    case types$1._import:
      if (this.options.ecmaVersion > 10 && starttype === types$1._import) {
        skipWhiteSpace.lastIndex = this.pos;
        var skip = skipWhiteSpace.exec(this.input);
        var next = this.pos + skip[0].length, nextCh = this.input.charCodeAt(next);
        if (nextCh === 40 || nextCh === 46) // '(' or '.'
          { return this.parseExpressionStatement(node, this.parseExpression()) }
      }

      if (!this.options.allowImportExportEverywhere) {
        if (!topLevel)
          { this.raise(this.start, "'import' and 'export' may only appear at the top level"); }
        if (!this.inModule)
          { this.raise(this.start, "'import' and 'export' may appear only with 'sourceType: module'"); }
      }
      return starttype === types$1._import ? this.parseImport(node) : this.parseExport(node, exports)

      // If the statement does not start with a statement keyword or a
      // brace, it's an ExpressionStatement or LabeledStatement. We
      // simply start parsing an expression, and afterwards, if the
      // next token is a colon and the expression was a simple
      // Identifier node, we switch to interpreting it as a label.
    default:
      if (this.isAsyncFunction()) {
        if (context) { this.unexpected(); }
        this.next();
        return this.parseFunctionStatement(node, true, !context)
      }

      var usingKind = this.isAwaitUsing(false) ? "await using" : this.isUsing(false) ? "using" : null;
      if (usingKind) {
        if (topLevel && this.options.sourceType === "script") {
          this.raise(this.start, "Using declaration cannot appear in the top level when source type is `script`");
        }
        if (usingKind === "await using") {
          if (!this.canAwait) {
            this.raise(this.start, "Await using cannot appear outside of async function");
          }
          this.next();
        }
        this.next();
        this.parseVar(node, false, usingKind);
        this.semicolon();
        return this.finishNode(node, "VariableDeclaration")
      }

      var maybeName = this.value, expr = this.parseExpression();
      if (starttype === types$1.name && expr.type === "Identifier" && this.eat(types$1.colon))
        { return this.parseLabeledStatement(node, maybeName, expr, context) }
      else { return this.parseExpressionStatement(node, expr) }
    }
  };

  pp$8.parseBreakContinueStatement = function(node, keyword) {
    var isBreak = keyword === "break";
    this.next();
    if (this.eat(types$1.semi) || this.insertSemicolon()) { node.label = null; }
    else if (this.type !== types$1.name) { this.unexpected(); }
    else {
      node.label = this.parseIdent();
      this.semicolon();
    }

    // Verify that there is an actual destination to break or
    // continue to.
    var i = 0;
    for (; i < this.labels.length; ++i) {
      var lab = this.labels[i];
      if (node.label == null || lab.name === node.label.name) {
        if (lab.kind != null && (isBreak || lab.kind === "loop")) { break }
        if (node.label && isBreak) { break }
      }
    }
    if (i === this.labels.length) { this.raise(node.start, "Unsyntactic " + keyword); }
    return this.finishNode(node, isBreak ? "BreakStatement" : "ContinueStatement")
  };

  pp$8.parseDebuggerStatement = function(node) {
    this.next();
    this.semicolon();
    return this.finishNode(node, "DebuggerStatement")
  };

  pp$8.parseDoStatement = function(node) {
    this.next();
    this.labels.push(loopLabel);
    node.body = this.parseStatement("do");
    this.labels.pop();
    this.expect(types$1._while);
    node.test = this.parseParenExpression();
    if (this.options.ecmaVersion >= 6)
      { this.eat(types$1.semi); }
    else
      { this.semicolon(); }
    return this.finishNode(node, "DoWhileStatement")
  };

  // Disambiguating between a `for` and a `for`/`in` or `for`/`of`
  // loop is non-trivial. Basically, we have to parse the init `var`
  // statement or expression, disallowing the `in` operator (see
  // the second parameter to `parseExpression`), and then check
  // whether the next token is `in` or `of`. When there is no init
  // part (semicolon immediately after the opening parenthesis), it
  // is a regular `for` loop.

  pp$8.parseForStatement = function(node) {
    this.next();
    var awaitAt = (this.options.ecmaVersion >= 9 && this.canAwait && this.eatContextual("await")) ? this.lastTokStart : -1;
    this.labels.push(loopLabel);
    this.enterScope(0);
    this.expect(types$1.parenL);
    if (this.type === types$1.semi) {
      if (awaitAt > -1) { this.unexpected(awaitAt); }
      return this.parseFor(node, null)
    }
    var isLet = this.isLet();
    if (this.type === types$1._var || this.type === types$1._const || isLet) {
      var init$1 = this.startNode(), kind = isLet ? "let" : this.value;
      this.next();
      this.parseVar(init$1, true, kind);
      this.finishNode(init$1, "VariableDeclaration");
      return this.parseForAfterInit(node, init$1, awaitAt)
    }
    var startsWithLet = this.isContextual("let"), isForOf = false;

    var usingKind = this.isUsing(true) ? "using" : this.isAwaitUsing(true) ? "await using" : null;
    if (usingKind) {
      var init$2 = this.startNode();
      this.next();
      if (usingKind === "await using") { this.next(); }
      this.parseVar(init$2, true, usingKind);
      this.finishNode(init$2, "VariableDeclaration");
      return this.parseForAfterInit(node, init$2, awaitAt)
    }
    var containsEsc = this.containsEsc;
    var refDestructuringErrors = new DestructuringErrors;
    var initPos = this.start;
    var init = awaitAt > -1
      ? this.parseExprSubscripts(refDestructuringErrors, "await")
      : this.parseExpression(true, refDestructuringErrors);
    if (this.type === types$1._in || (isForOf = this.options.ecmaVersion >= 6 && this.isContextual("of"))) {
      if (awaitAt > -1) { // implies `ecmaVersion >= 9` (see declaration of awaitAt)
        if (this.type === types$1._in) { this.unexpected(awaitAt); }
        node.await = true;
      } else if (isForOf && this.options.ecmaVersion >= 8) {
        if (init.start === initPos && !containsEsc && init.type === "Identifier" && init.name === "async") { this.unexpected(); }
        else if (this.options.ecmaVersion >= 9) { node.await = false; }
      }
      if (startsWithLet && isForOf) { this.raise(init.start, "The left-hand side of a for-of loop may not start with 'let'."); }
      this.toAssignable(init, false, refDestructuringErrors);
      this.checkLValPattern(init);
      return this.parseForIn(node, init)
    } else {
      this.checkExpressionErrors(refDestructuringErrors, true);
    }
    if (awaitAt > -1) { this.unexpected(awaitAt); }
    return this.parseFor(node, init)
  };

  // Helper method to parse for loop after variable initialization
  pp$8.parseForAfterInit = function(node, init, awaitAt) {
    if ((this.type === types$1._in || (this.options.ecmaVersion >= 6 && this.isContextual("of"))) && init.declarations.length === 1) {
      if (this.options.ecmaVersion >= 9) {
        if (this.type === types$1._in) {
          if (awaitAt > -1) { this.unexpected(awaitAt); }
        } else { node.await = awaitAt > -1; }
      }
      return this.parseForIn(node, init)
    }
    if (awaitAt > -1) { this.unexpected(awaitAt); }
    return this.parseFor(node, init)
  };

  pp$8.parseFunctionStatement = function(node, isAsync, declarationPosition) {
    this.next();
    return this.parseFunction(node, FUNC_STATEMENT | (declarationPosition ? 0 : FUNC_HANGING_STATEMENT), false, isAsync)
  };

  pp$8.parseIfStatement = function(node) {
    this.next();
    node.test = this.parseParenExpression();
    // allow function declarations in branches, but only in non-strict mode
    node.consequent = this.parseStatement("if");
    node.alternate = this.eat(types$1._else) ? this.parseStatement("if") : null;
    return this.finishNode(node, "IfStatement")
  };

  pp$8.parseReturnStatement = function(node) {
    if (!this.inFunction && !this.options.allowReturnOutsideFunction)
      { this.raise(this.start, "'return' outside of function"); }
    this.next();

    // In `return` (and `break`/`continue`), the keywords with
    // optional arguments, we eagerly look for a semicolon or the
    // possibility to insert one.

    if (this.eat(types$1.semi) || this.insertSemicolon()) { node.argument = null; }
    else { node.argument = this.parseExpression(); this.semicolon(); }
    return this.finishNode(node, "ReturnStatement")
  };

  pp$8.parseSwitchStatement = function(node) {
    this.next();
    node.discriminant = this.parseParenExpression();
    node.cases = [];
    this.expect(types$1.braceL);
    this.labels.push(switchLabel);
    this.enterScope(0);

    // Statements under must be grouped (by label) in SwitchCase
    // nodes. `cur` is used to keep the node that we are currently
    // adding statements to.

    var cur;
    for (var sawDefault = false; this.type !== types$1.braceR;) {
      if (this.type === types$1._case || this.type === types$1._default) {
        var isCase = this.type === types$1._case;
        if (cur) { this.finishNode(cur, "SwitchCase"); }
        node.cases.push(cur = this.startNode());
        cur.consequent = [];
        this.next();
        if (isCase) {
          cur.test = this.parseExpression();
        } else {
          if (sawDefault) { this.raiseRecoverable(this.lastTokStart, "Multiple default clauses"); }
          sawDefault = true;
          cur.test = null;
        }
        this.expect(types$1.colon);
      } else {
        if (!cur) { this.unexpected(); }
        cur.consequent.push(this.parseStatement(null));
      }
    }
    this.exitScope();
    if (cur) { this.finishNode(cur, "SwitchCase"); }
    this.next(); // Closing brace
    this.labels.pop();
    return this.finishNode(node, "SwitchStatement")
  };

  pp$8.parseThrowStatement = function(node) {
    this.next();
    if (lineBreak.test(this.input.slice(this.lastTokEnd, this.start)))
      { this.raise(this.lastTokEnd, "Illegal newline after throw"); }
    node.argument = this.parseExpression();
    this.semicolon();
    return this.finishNode(node, "ThrowStatement")
  };

  // Reused empty array added for node fields that are always empty.

  var empty$1 = [];

  pp$8.parseCatchClauseParam = function() {
    var param = this.parseBindingAtom();
    var simple = param.type === "Identifier";
    this.enterScope(simple ? SCOPE_SIMPLE_CATCH : 0);
    this.checkLValPattern(param, simple ? BIND_SIMPLE_CATCH : BIND_LEXICAL);
    this.expect(types$1.parenR);

    return param
  };

  pp$8.parseTryStatement = function(node) {
    this.next();
    node.block = this.parseBlock();
    node.handler = null;
    if (this.type === types$1._catch) {
      var clause = this.startNode();
      this.next();
      if (this.eat(types$1.parenL)) {
        clause.param = this.parseCatchClauseParam();
      } else {
        if (this.options.ecmaVersion < 10) { this.unexpected(); }
        clause.param = null;
        this.enterScope(0);
      }
      clause.body = this.parseBlock(false);
      this.exitScope();
      node.handler = this.finishNode(clause, "CatchClause");
    }
    node.finalizer = this.eat(types$1._finally) ? this.parseBlock() : null;
    if (!node.handler && !node.finalizer)
      { this.raise(node.start, "Missing catch or finally clause"); }
    return this.finishNode(node, "TryStatement")
  };

  pp$8.parseVarStatement = function(node, kind, allowMissingInitializer) {
    this.next();
    this.parseVar(node, false, kind, allowMissingInitializer);
    this.semicolon();
    return this.finishNode(node, "VariableDeclaration")
  };

  pp$8.parseWhileStatement = function(node) {
    this.next();
    node.test = this.parseParenExpression();
    this.labels.push(loopLabel);
    node.body = this.parseStatement("while");
    this.labels.pop();
    return this.finishNode(node, "WhileStatement")
  };

  pp$8.parseWithStatement = function(node) {
    if (this.strict) { this.raise(this.start, "'with' in strict mode"); }
    this.next();
    node.object = this.parseParenExpression();
    node.body = this.parseStatement("with");
    return this.finishNode(node, "WithStatement")
  };

  pp$8.parseEmptyStatement = function(node) {
    this.next();
    return this.finishNode(node, "EmptyStatement")
  };

  pp$8.parseLabeledStatement = function(node, maybeName, expr, context) {
    for (var i$1 = 0, list = this.labels; i$1 < list.length; i$1 += 1)
      {
      var label = list[i$1];

      if (label.name === maybeName)
        { this.raise(expr.start, "Label '" + maybeName + "' is already declared");
    } }
    var kind = this.type.isLoop ? "loop" : this.type === types$1._switch ? "switch" : null;
    for (var i = this.labels.length - 1; i >= 0; i--) {
      var label$1 = this.labels[i];
      if (label$1.statementStart === node.start) {
        // Update information about previous labels on this node
        label$1.statementStart = this.start;
        label$1.kind = kind;
      } else { break }
    }
    this.labels.push({name: maybeName, kind: kind, statementStart: this.start});
    node.body = this.parseStatement(context ? context.indexOf("label") === -1 ? context + "label" : context : "label");
    this.labels.pop();
    node.label = expr;
    return this.finishNode(node, "LabeledStatement")
  };

  pp$8.parseExpressionStatement = function(node, expr) {
    node.expression = expr;
    this.semicolon();
    return this.finishNode(node, "ExpressionStatement")
  };

  // Parse a semicolon-enclosed block of statements, handling `"use
  // strict"` declarations when `allowStrict` is true (used for
  // function bodies).

  pp$8.parseBlock = function(createNewLexicalScope, node, exitStrict) {
    if ( createNewLexicalScope === void 0 ) createNewLexicalScope = true;
    if ( node === void 0 ) node = this.startNode();

    node.body = [];
    this.expect(types$1.braceL);
    if (createNewLexicalScope) { this.enterScope(0); }
    while (this.type !== types$1.braceR) {
      var stmt = this.parseStatement(null);
      node.body.push(stmt);
    }
    if (exitStrict) { this.strict = false; }
    this.next();
    if (createNewLexicalScope) { this.exitScope(); }
    return this.finishNode(node, "BlockStatement")
  };

  // Parse a regular `for` loop. The disambiguation code in
  // `parseStatement` will already have parsed the init statement or
  // expression.

  pp$8.parseFor = function(node, init) {
    node.init = init;
    this.expect(types$1.semi);
    node.test = this.type === types$1.semi ? null : this.parseExpression();
    this.expect(types$1.semi);
    node.update = this.type === types$1.parenR ? null : this.parseExpression();
    this.expect(types$1.parenR);
    node.body = this.parseStatement("for");
    this.exitScope();
    this.labels.pop();
    return this.finishNode(node, "ForStatement")
  };

  // Parse a `for`/`in` and `for`/`of` loop, which are almost
  // same from parser's perspective.

  pp$8.parseForIn = function(node, init) {
    var isForIn = this.type === types$1._in;
    this.next();

    if (
      init.type === "VariableDeclaration" &&
      init.declarations[0].init != null &&
      (
        !isForIn ||
        this.options.ecmaVersion < 8 ||
        this.strict ||
        init.kind !== "var" ||
        init.declarations[0].id.type !== "Identifier"
      )
    ) {
      this.raise(
        init.start,
        ((isForIn ? "for-in" : "for-of") + " loop variable declaration may not have an initializer")
      );
    }
    node.left = init;
    node.right = isForIn ? this.parseExpression() : this.parseMaybeAssign();
    this.expect(types$1.parenR);
    node.body = this.parseStatement("for");
    this.exitScope();
    this.labels.pop();
    return this.finishNode(node, isForIn ? "ForInStatement" : "ForOfStatement")
  };

  // Parse a list of variable declarations.

  pp$8.parseVar = function(node, isFor, kind, allowMissingInitializer) {
    node.declarations = [];
    node.kind = kind;
    for (;;) {
      var decl = this.startNode();
      this.parseVarId(decl, kind);
      if (this.eat(types$1.eq)) {
        decl.init = this.parseMaybeAssign(isFor);
      } else if (!allowMissingInitializer && kind === "const" && !(this.type === types$1._in || (this.options.ecmaVersion >= 6 && this.isContextual("of")))) {
        this.unexpected();
      } else if (!allowMissingInitializer && (kind === "using" || kind === "await using") && this.options.ecmaVersion >= 17 && this.type !== types$1._in && !this.isContextual("of")) {
        this.raise(this.lastTokEnd, ("Missing initializer in " + kind + " declaration"));
      } else if (!allowMissingInitializer && decl.id.type !== "Identifier" && !(isFor && (this.type === types$1._in || this.isContextual("of")))) {
        this.raise(this.lastTokEnd, "Complex binding patterns require an initialization value");
      } else {
        decl.init = null;
      }
      node.declarations.push(this.finishNode(decl, "VariableDeclarator"));
      if (!this.eat(types$1.comma)) { break }
    }
    return node
  };

  pp$8.parseVarId = function(decl, kind) {
    decl.id = kind === "using" || kind === "await using"
      ? this.parseIdent()
      : this.parseBindingAtom();

    this.checkLValPattern(decl.id, kind === "var" ? BIND_VAR : BIND_LEXICAL, false);
  };

  var FUNC_STATEMENT = 1, FUNC_HANGING_STATEMENT = 2, FUNC_NULLABLE_ID = 4;

  // Parse a function declaration or literal (depending on the
  // `statement & FUNC_STATEMENT`).

  // Remove `allowExpressionBody` for 7.0.0, as it is only called with false
  pp$8.parseFunction = function(node, statement, allowExpressionBody, isAsync, forInit) {
    this.initFunction(node);
    if (this.options.ecmaVersion >= 9 || this.options.ecmaVersion >= 6 && !isAsync) {
      if (this.type === types$1.star && (statement & FUNC_HANGING_STATEMENT))
        { this.unexpected(); }
      node.generator = this.eat(types$1.star);
    }
    if (this.options.ecmaVersion >= 8)
      { node.async = !!isAsync; }

    if (statement & FUNC_STATEMENT) {
      node.id = (statement & FUNC_NULLABLE_ID) && this.type !== types$1.name ? null : this.parseIdent();
      if (node.id && !(statement & FUNC_HANGING_STATEMENT))
        // If it is a regular function declaration in sloppy mode, then it is
        // subject to Annex B semantics (BIND_FUNCTION). Otherwise, the binding
        // mode depends on properties of the current scope (see
        // treatFunctionsAsVar).
        { this.checkLValSimple(node.id, (this.strict || node.generator || node.async) ? this.treatFunctionsAsVar ? BIND_VAR : BIND_LEXICAL : BIND_FUNCTION); }
    }

    var oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;
    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;
    this.enterScope(functionFlags(node.async, node.generator));

    if (!(statement & FUNC_STATEMENT))
      { node.id = this.type === types$1.name ? this.parseIdent() : null; }

    this.parseFunctionParams(node);
    this.parseFunctionBody(node, allowExpressionBody, false, forInit);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, (statement & FUNC_STATEMENT) ? "FunctionDeclaration" : "FunctionExpression")
  };

  pp$8.parseFunctionParams = function(node) {
    this.expect(types$1.parenL);
    node.params = this.parseBindingList(types$1.parenR, false, this.options.ecmaVersion >= 8);
    this.checkYieldAwaitInDefaultParams();
  };

  // Parse a class declaration or literal (depending on the
  // `isStatement` parameter).

  pp$8.parseClass = function(node, isStatement) {
    this.next();

    // ecma-262 14.6 Class Definitions
    // A class definition is always strict mode code.
    var oldStrict = this.strict;
    this.strict = true;

    this.parseClassId(node, isStatement);
    this.parseClassSuper(node);
    var privateNameMap = this.enterClassBody();
    var classBody = this.startNode();
    var hadConstructor = false;
    classBody.body = [];
    this.expect(types$1.braceL);
    while (this.type !== types$1.braceR) {
      var element = this.parseClassElement(node.superClass !== null);
      if (element) {
        classBody.body.push(element);
        if (element.type === "MethodDefinition" && element.kind === "constructor") {
          if (hadConstructor) { this.raiseRecoverable(element.start, "Duplicate constructor in the same class"); }
          hadConstructor = true;
        } else if (element.key && element.key.type === "PrivateIdentifier" && isPrivateNameConflicted(privateNameMap, element)) {
          this.raiseRecoverable(element.key.start, ("Identifier '#" + (element.key.name) + "' has already been declared"));
        }
      }
    }
    this.strict = oldStrict;
    this.next();
    node.body = this.finishNode(classBody, "ClassBody");
    this.exitClassBody();
    return this.finishNode(node, isStatement ? "ClassDeclaration" : "ClassExpression")
  };

  pp$8.parseClassElement = function(constructorAllowsSuper) {
    if (this.eat(types$1.semi)) { return null }

    var ecmaVersion = this.options.ecmaVersion;
    var node = this.startNode();
    var keyName = "";
    var isGenerator = false;
    var isAsync = false;
    var kind = "method";
    var isStatic = false;

    if (this.eatContextual("static")) {
      // Parse static init block
      if (ecmaVersion >= 13 && this.eat(types$1.braceL)) {
        this.parseClassStaticBlock(node);
        return node
      }
      if (this.isClassElementNameStart() || this.type === types$1.star) {
        isStatic = true;
      } else {
        keyName = "static";
      }
    }
    node.static = isStatic;
    if (!keyName && ecmaVersion >= 8 && this.eatContextual("async")) {
      if ((this.isClassElementNameStart() || this.type === types$1.star) && !this.canInsertSemicolon()) {
        isAsync = true;
      } else {
        keyName = "async";
      }
    }
    if (!keyName && (ecmaVersion >= 9 || !isAsync) && this.eat(types$1.star)) {
      isGenerator = true;
    }
    if (!keyName && !isAsync && !isGenerator) {
      var lastValue = this.value;
      if (this.eatContextual("get") || this.eatContextual("set")) {
        if (this.isClassElementNameStart()) {
          kind = lastValue;
        } else {
          keyName = lastValue;
        }
      }
    }

    // Parse element name
    if (keyName) {
      // 'async', 'get', 'set', or 'static' were not a keyword contextually.
      // The last token is any of those. Make it the element name.
      node.computed = false;
      node.key = this.startNodeAt(this.lastTokStart, this.lastTokStartLoc);
      node.key.name = keyName;
      this.finishNode(node.key, "Identifier");
    } else {
      this.parseClassElementName(node);
    }

    // Parse element value
    if (ecmaVersion < 13 || this.type === types$1.parenL || kind !== "method" || isGenerator || isAsync) {
      var isConstructor = !node.static && checkKeyName(node, "constructor");
      var allowsDirectSuper = isConstructor && constructorAllowsSuper;
      // Couldn't move this check into the 'parseClassMethod' method for backward compatibility.
      if (isConstructor && kind !== "method") { this.raise(node.key.start, "Constructor can't have get/set modifier"); }
      node.kind = isConstructor ? "constructor" : kind;
      this.parseClassMethod(node, isGenerator, isAsync, allowsDirectSuper);
    } else {
      this.parseClassField(node);
    }

    return node
  };

  pp$8.isClassElementNameStart = function() {
    return (
      this.type === types$1.name ||
      this.type === types$1.privateId ||
      this.type === types$1.num ||
      this.type === types$1.string ||
      this.type === types$1.bracketL ||
      this.type.keyword
    )
  };

  pp$8.parseClassElementName = function(element) {
    if (this.type === types$1.privateId) {
      if (this.value === "constructor") {
        this.raise(this.start, "Classes can't have an element named '#constructor'");
      }
      element.computed = false;
      element.key = this.parsePrivateIdent();
    } else {
      this.parsePropertyName(element);
    }
  };

  pp$8.parseClassMethod = function(method, isGenerator, isAsync, allowsDirectSuper) {
    // Check key and flags
    var key = method.key;
    if (method.kind === "constructor") {
      if (isGenerator) { this.raise(key.start, "Constructor can't be a generator"); }
      if (isAsync) { this.raise(key.start, "Constructor can't be an async method"); }
    } else if (method.static && checkKeyName(method, "prototype")) {
      this.raise(key.start, "Classes may not have a static property named prototype");
    }

    // Parse value
    var value = method.value = this.parseMethod(isGenerator, isAsync, allowsDirectSuper);

    // Check value
    if (method.kind === "get" && value.params.length !== 0)
      { this.raiseRecoverable(value.start, "getter should have no params"); }
    if (method.kind === "set" && value.params.length !== 1)
      { this.raiseRecoverable(value.start, "setter should have exactly one param"); }
    if (method.kind === "set" && value.params[0].type === "RestElement")
      { this.raiseRecoverable(value.params[0].start, "Setter cannot use rest params"); }

    return this.finishNode(method, "MethodDefinition")
  };

  pp$8.parseClassField = function(field) {
    if (checkKeyName(field, "constructor")) {
      this.raise(field.key.start, "Classes can't have a field named 'constructor'");
    } else if (field.static && checkKeyName(field, "prototype")) {
      this.raise(field.key.start, "Classes can't have a static field named 'prototype'");
    }

    if (this.eat(types$1.eq)) {
      // To raise SyntaxError if 'arguments' exists in the initializer.
      this.enterScope(SCOPE_CLASS_FIELD_INIT | SCOPE_SUPER);
      field.value = this.parseMaybeAssign();
      this.exitScope();
    } else {
      field.value = null;
    }
    this.semicolon();

    return this.finishNode(field, "PropertyDefinition")
  };

  pp$8.parseClassStaticBlock = function(node) {
    node.body = [];

    var oldLabels = this.labels;
    this.labels = [];
    this.enterScope(SCOPE_CLASS_STATIC_BLOCK | SCOPE_SUPER);
    while (this.type !== types$1.braceR) {
      var stmt = this.parseStatement(null);
      node.body.push(stmt);
    }
    this.next();
    this.exitScope();
    this.labels = oldLabels;

    return this.finishNode(node, "StaticBlock")
  };

  pp$8.parseClassId = function(node, isStatement) {
    if (this.type === types$1.name) {
      node.id = this.parseIdent();
      if (isStatement)
        { this.checkLValSimple(node.id, BIND_LEXICAL, false); }
    } else {
      if (isStatement === true)
        { this.unexpected(); }
      node.id = null;
    }
  };

  pp$8.parseClassSuper = function(node) {
    node.superClass = this.eat(types$1._extends) ? this.parseExprSubscripts(null, false) : null;
  };

  pp$8.enterClassBody = function() {
    var element = {declared: Object.create(null), used: []};
    this.privateNameStack.push(element);
    return element.declared
  };

  pp$8.exitClassBody = function() {
    var ref = this.privateNameStack.pop();
    var declared = ref.declared;
    var used = ref.used;
    if (!this.options.checkPrivateFields) { return }
    var len = this.privateNameStack.length;
    var parent = len === 0 ? null : this.privateNameStack[len - 1];
    for (var i = 0; i < used.length; ++i) {
      var id = used[i];
      if (!hasOwn(declared, id.name)) {
        if (parent) {
          parent.used.push(id);
        } else {
          this.raiseRecoverable(id.start, ("Private field '#" + (id.name) + "' must be declared in an enclosing class"));
        }
      }
    }
  };

  function isPrivateNameConflicted(privateNameMap, element) {
    var name = element.key.name;
    var curr = privateNameMap[name];

    var next = "true";
    if (element.type === "MethodDefinition" && (element.kind === "get" || element.kind === "set")) {
      next = (element.static ? "s" : "i") + element.kind;
    }

    // `class { get #a(){}; static set #a(_){} }` is also conflict.
    if (
      curr === "iget" && next === "iset" ||
      curr === "iset" && next === "iget" ||
      curr === "sget" && next === "sset" ||
      curr === "sset" && next === "sget"
    ) {
      privateNameMap[name] = "true";
      return false
    } else if (!curr) {
      privateNameMap[name] = next;
      return false
    } else {
      return true
    }
  }

  function checkKeyName(node, name) {
    var computed = node.computed;
    var key = node.key;
    return !computed && (
      key.type === "Identifier" && key.name === name ||
      key.type === "Literal" && key.value === name
    )
  }

  // Parses module export declaration.

  pp$8.parseExportAllDeclaration = function(node, exports) {
    if (this.options.ecmaVersion >= 11) {
      if (this.eatContextual("as")) {
        node.exported = this.parseModuleExportName();
        this.checkExport(exports, node.exported, this.lastTokStart);
      } else {
        node.exported = null;
      }
    }
    this.expectContextual("from");
    if (this.type !== types$1.string) { this.unexpected(); }
    node.source = this.parseExprAtom();
    if (this.options.ecmaVersion >= 16)
      { node.attributes = this.parseWithClause(); }
    this.semicolon();
    return this.finishNode(node, "ExportAllDeclaration")
  };

  pp$8.parseExport = function(node, exports) {
    this.next();
    // export * from '...'
    if (this.eat(types$1.star)) {
      return this.parseExportAllDeclaration(node, exports)
    }
    if (this.eat(types$1._default)) { // export default ...
      this.checkExport(exports, "default", this.lastTokStart);
      node.declaration = this.parseExportDefaultDeclaration();
      return this.finishNode(node, "ExportDefaultDeclaration")
    }
    // export var|const|let|function|class ...
    if (this.shouldParseExportStatement()) {
      node.declaration = this.parseExportDeclaration(node);
      if (node.declaration.type === "VariableDeclaration")
        { this.checkVariableExport(exports, node.declaration.declarations); }
      else
        { this.checkExport(exports, node.declaration.id, node.declaration.id.start); }
      node.specifiers = [];
      node.source = null;
      if (this.options.ecmaVersion >= 16)
        { node.attributes = []; }
    } else { // export { x, y as z } [from '...']
      node.declaration = null;
      node.specifiers = this.parseExportSpecifiers(exports);
      if (this.eatContextual("from")) {
        if (this.type !== types$1.string) { this.unexpected(); }
        node.source = this.parseExprAtom();
        if (this.options.ecmaVersion >= 16)
          { node.attributes = this.parseWithClause(); }
      } else {
        for (var i = 0, list = node.specifiers; i < list.length; i += 1) {
          // check for keywords used as local names
          var spec = list[i];

          this.checkUnreserved(spec.local);
          // check if export is defined
          this.checkLocalExport(spec.local);

          if (spec.local.type === "Literal") {
            this.raise(spec.local.start, "A string literal cannot be used as an exported binding without `from`.");
          }
        }

        node.source = null;
        if (this.options.ecmaVersion >= 16)
          { node.attributes = []; }
      }
      this.semicolon();
    }
    return this.finishNode(node, "ExportNamedDeclaration")
  };

  pp$8.parseExportDeclaration = function(node) {
    return this.parseStatement(null)
  };

  pp$8.parseExportDefaultDeclaration = function() {
    var isAsync;
    if (this.type === types$1._function || (isAsync = this.isAsyncFunction())) {
      var fNode = this.startNode();
      this.next();
      if (isAsync) { this.next(); }
      return this.parseFunction(fNode, FUNC_STATEMENT | FUNC_NULLABLE_ID, false, isAsync)
    } else if (this.type === types$1._class) {
      var cNode = this.startNode();
      return this.parseClass(cNode, "nullableID")
    } else {
      var declaration = this.parseMaybeAssign();
      this.semicolon();
      return declaration
    }
  };

  pp$8.checkExport = function(exports, name, pos) {
    if (!exports) { return }
    if (typeof name !== "string")
      { name = name.type === "Identifier" ? name.name : name.value; }
    if (hasOwn(exports, name))
      { this.raiseRecoverable(pos, "Duplicate export '" + name + "'"); }
    exports[name] = true;
  };

  pp$8.checkPatternExport = function(exports, pat) {
    var type = pat.type;
    if (type === "Identifier")
      { this.checkExport(exports, pat, pat.start); }
    else if (type === "ObjectPattern")
      { for (var i = 0, list = pat.properties; i < list.length; i += 1)
        {
          var prop = list[i];

          this.checkPatternExport(exports, prop);
        } }
    else if (type === "ArrayPattern")
      { for (var i$1 = 0, list$1 = pat.elements; i$1 < list$1.length; i$1 += 1) {
        var elt = list$1[i$1];

          if (elt) { this.checkPatternExport(exports, elt); }
      } }
    else if (type === "Property")
      { this.checkPatternExport(exports, pat.value); }
    else if (type === "AssignmentPattern")
      { this.checkPatternExport(exports, pat.left); }
    else if (type === "RestElement")
      { this.checkPatternExport(exports, pat.argument); }
  };

  pp$8.checkVariableExport = function(exports, decls) {
    if (!exports) { return }
    for (var i = 0, list = decls; i < list.length; i += 1)
      {
      var decl = list[i];

      this.checkPatternExport(exports, decl.id);
    }
  };

  pp$8.shouldParseExportStatement = function() {
    return this.type.keyword === "var" ||
      this.type.keyword === "const" ||
      this.type.keyword === "class" ||
      this.type.keyword === "function" ||
      this.isLet() ||
      this.isAsyncFunction()
  };

  // Parses a comma-separated list of module exports.

  pp$8.parseExportSpecifier = function(exports) {
    var node = this.startNode();
    node.local = this.parseModuleExportName();

    node.exported = this.eatContextual("as") ? this.parseModuleExportName() : node.local;
    this.checkExport(
      exports,
      node.exported,
      node.exported.start
    );

    return this.finishNode(node, "ExportSpecifier")
  };

  pp$8.parseExportSpecifiers = function(exports) {
    var nodes = [], first = true;
    // export { x, y as z } [from '...']
    this.expect(types$1.braceL);
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      nodes.push(this.parseExportSpecifier(exports));
    }
    return nodes
  };

  // Parses import declaration.

  pp$8.parseImport = function(node) {
    this.next();

    // import '...'
    if (this.type === types$1.string) {
      node.specifiers = empty$1;
      node.source = this.parseExprAtom();
    } else {
      node.specifiers = this.parseImportSpecifiers();
      this.expectContextual("from");
      node.source = this.type === types$1.string ? this.parseExprAtom() : this.unexpected();
    }
    if (this.options.ecmaVersion >= 16)
      { node.attributes = this.parseWithClause(); }
    this.semicolon();
    return this.finishNode(node, "ImportDeclaration")
  };

  // Parses a comma-separated list of module imports.

  pp$8.parseImportSpecifier = function() {
    var node = this.startNode();
    node.imported = this.parseModuleExportName();

    if (this.eatContextual("as")) {
      node.local = this.parseIdent();
    } else {
      this.checkUnreserved(node.imported);
      node.local = node.imported;
    }
    this.checkLValSimple(node.local, BIND_LEXICAL);

    return this.finishNode(node, "ImportSpecifier")
  };

  pp$8.parseImportDefaultSpecifier = function() {
    // import defaultObj, { x, y as z } from '...'
    var node = this.startNode();
    node.local = this.parseIdent();
    this.checkLValSimple(node.local, BIND_LEXICAL);
    return this.finishNode(node, "ImportDefaultSpecifier")
  };

  pp$8.parseImportNamespaceSpecifier = function() {
    var node = this.startNode();
    this.next();
    this.expectContextual("as");
    node.local = this.parseIdent();
    this.checkLValSimple(node.local, BIND_LEXICAL);
    return this.finishNode(node, "ImportNamespaceSpecifier")
  };

  pp$8.parseImportSpecifiers = function() {
    var nodes = [], first = true;
    if (this.type === types$1.name) {
      nodes.push(this.parseImportDefaultSpecifier());
      if (!this.eat(types$1.comma)) { return nodes }
    }
    if (this.type === types$1.star) {
      nodes.push(this.parseImportNamespaceSpecifier());
      return nodes
    }
    this.expect(types$1.braceL);
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      nodes.push(this.parseImportSpecifier());
    }
    return nodes
  };

  pp$8.parseWithClause = function() {
    var nodes = [];
    if (!this.eat(types$1._with)) {
      return nodes
    }
    this.expect(types$1.braceL);
    var attributeKeys = {};
    var first = true;
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      var attr = this.parseImportAttribute();
      var keyName = attr.key.type === "Identifier" ? attr.key.name : attr.key.value;
      if (hasOwn(attributeKeys, keyName))
        { this.raiseRecoverable(attr.key.start, "Duplicate attribute key '" + keyName + "'"); }
      attributeKeys[keyName] = true;
      nodes.push(attr);
    }
    return nodes
  };

  pp$8.parseImportAttribute = function() {
    var node = this.startNode();
    node.key = this.type === types$1.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== "never");
    this.expect(types$1.colon);
    if (this.type !== types$1.string) {
      this.unexpected();
    }
    node.value = this.parseExprAtom();
    return this.finishNode(node, "ImportAttribute")
  };

  pp$8.parseModuleExportName = function() {
    if (this.options.ecmaVersion >= 13 && this.type === types$1.string) {
      var stringLiteral = this.parseLiteral(this.value);
      if (loneSurrogate.test(stringLiteral.value)) {
        this.raise(stringLiteral.start, "An export name cannot include a lone surrogate.");
      }
      return stringLiteral
    }
    return this.parseIdent(true)
  };

  // Set `ExpressionStatement#directive` property for directive prologues.
  pp$8.adaptDirectivePrologue = function(statements) {
    for (var i = 0; i < statements.length && this.isDirectiveCandidate(statements[i]); ++i) {
      statements[i].directive = statements[i].expression.raw.slice(1, -1);
    }
  };
  pp$8.isDirectiveCandidate = function(statement) {
    return (
      this.options.ecmaVersion >= 5 &&
      statement.type === "ExpressionStatement" &&
      statement.expression.type === "Literal" &&
      typeof statement.expression.value === "string" &&
      // Reject parenthesized strings.
      (this.input[statement.start] === "\"" || this.input[statement.start] === "'")
    )
  };

  var pp$7 = Parser.prototype;

  // Convert existing expression atom to assignable pattern
  // if possible.

  pp$7.toAssignable = function(node, isBinding, refDestructuringErrors) {
    if (this.options.ecmaVersion >= 6 && node) {
      switch (node.type) {
      case "Identifier":
        if (this.inAsync && node.name === "await")
          { this.raise(node.start, "Cannot use 'await' as identifier inside an async function"); }
        break

      case "ObjectPattern":
      case "ArrayPattern":
      case "AssignmentPattern":
      case "RestElement":
        break

      case "ObjectExpression":
        node.type = "ObjectPattern";
        if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
        for (var i = 0, list = node.properties; i < list.length; i += 1) {
          var prop = list[i];

        this.toAssignable(prop, isBinding);
          // Early error:
          //   AssignmentRestProperty[Yield, Await] :
          //     `...` DestructuringAssignmentTarget[Yield, Await]
          //
          //   It is a Syntax Error if |DestructuringAssignmentTarget| is an |ArrayLiteral| or an |ObjectLiteral|.
          if (
            prop.type === "RestElement" &&
            (prop.argument.type === "ArrayPattern" || prop.argument.type === "ObjectPattern")
          ) {
            this.raise(prop.argument.start, "Unexpected token");
          }
        }
        break

      case "Property":
        // AssignmentProperty has type === "Property"
        if (node.kind !== "init") { this.raise(node.key.start, "Object pattern can't contain getter or setter"); }
        this.toAssignable(node.value, isBinding);
        break

      case "ArrayExpression":
        node.type = "ArrayPattern";
        if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
        this.toAssignableList(node.elements, isBinding);
        break

      case "SpreadElement":
        node.type = "RestElement";
        this.toAssignable(node.argument, isBinding);
        if (node.argument.type === "AssignmentPattern")
          { this.raise(node.argument.start, "Rest elements cannot have a default value"); }
        break

      case "AssignmentExpression":
        if (node.operator !== "=") { this.raise(node.left.end, "Only '=' operator can be used for specifying default value."); }
        node.type = "AssignmentPattern";
        delete node.operator;
        this.toAssignable(node.left, isBinding);
        break

      case "ParenthesizedExpression":
        this.toAssignable(node.expression, isBinding, refDestructuringErrors);
        break

      case "ChainExpression":
        this.raiseRecoverable(node.start, "Optional chaining cannot appear in left-hand side");
        break

      case "MemberExpression":
        if (!isBinding) { break }

      default:
        this.raise(node.start, "Assigning to rvalue");
      }
    } else if (refDestructuringErrors) { this.checkPatternErrors(refDestructuringErrors, true); }
    return node
  };

  // Convert list of expression atoms to binding list.

  pp$7.toAssignableList = function(exprList, isBinding) {
    var end = exprList.length;
    for (var i = 0; i < end; i++) {
      var elt = exprList[i];
      if (elt) { this.toAssignable(elt, isBinding); }
    }
    if (end) {
      var last = exprList[end - 1];
      if (this.options.ecmaVersion === 6 && isBinding && last && last.type === "RestElement" && last.argument.type !== "Identifier")
        { this.unexpected(last.argument.start); }
    }
    return exprList
  };

  // Parses spread element.

  pp$7.parseSpread = function(refDestructuringErrors) {
    var node = this.startNode();
    this.next();
    node.argument = this.parseMaybeAssign(false, refDestructuringErrors);
    return this.finishNode(node, "SpreadElement")
  };

  pp$7.parseRestBinding = function() {
    var node = this.startNode();
    this.next();

    // RestElement inside of a function parameter must be an identifier
    if (this.options.ecmaVersion === 6 && this.type !== types$1.name)
      { this.unexpected(); }

    node.argument = this.parseBindingAtom();

    return this.finishNode(node, "RestElement")
  };

  // Parses lvalue (assignable) atom.

  pp$7.parseBindingAtom = function() {
    if (this.options.ecmaVersion >= 6) {
      switch (this.type) {
      case types$1.bracketL:
        var node = this.startNode();
        this.next();
        node.elements = this.parseBindingList(types$1.bracketR, true, true);
        return this.finishNode(node, "ArrayPattern")

      case types$1.braceL:
        return this.parseObj(true)
      }
    }
    return this.parseIdent()
  };

  pp$7.parseBindingList = function(close, allowEmpty, allowTrailingComma, allowModifiers) {
    var elts = [], first = true;
    while (!this.eat(close)) {
      if (first) { first = false; }
      else { this.expect(types$1.comma); }
      if (allowEmpty && this.type === types$1.comma) {
        elts.push(null);
      } else if (allowTrailingComma && this.afterTrailingComma(close)) {
        break
      } else if (this.type === types$1.ellipsis) {
        var rest = this.parseRestBinding();
        this.parseBindingListItem(rest);
        elts.push(rest);
        if (this.type === types$1.comma) { this.raiseRecoverable(this.start, "Comma is not permitted after the rest element"); }
        this.expect(close);
        break
      } else {
        elts.push(this.parseAssignableListItem(allowModifiers));
      }
    }
    return elts
  };

  pp$7.parseAssignableListItem = function(allowModifiers) {
    var elem = this.parseMaybeDefault(this.start, this.startLoc);
    this.parseBindingListItem(elem);
    return elem
  };

  pp$7.parseBindingListItem = function(param) {
    return param
  };

  // Parses assignment pattern around given atom if possible.

  pp$7.parseMaybeDefault = function(startPos, startLoc, left) {
    left = left || this.parseBindingAtom();
    if (this.options.ecmaVersion < 6 || !this.eat(types$1.eq)) { return left }
    var node = this.startNodeAt(startPos, startLoc);
    node.left = left;
    node.right = this.parseMaybeAssign();
    return this.finishNode(node, "AssignmentPattern")
  };

  // The following three functions all verify that a node is an lvalue —
  // something that can be bound, or assigned to. In order to do so, they perform
  // a variety of checks:
  //
  // - Check that none of the bound/assigned-to identifiers are reserved words.
  // - Record name declarations for bindings in the appropriate scope.
  // - Check duplicate argument names, if checkClashes is set.
  //
  // If a complex binding pattern is encountered (e.g., object and array
  // destructuring), the entire pattern is recursively checked.
  //
  // There are three versions of checkLVal*() appropriate for different
  // circumstances:
  //
  // - checkLValSimple() shall be used if the syntactic construct supports
  //   nothing other than identifiers and member expressions. Parenthesized
  //   expressions are also correctly handled. This is generally appropriate for
  //   constructs for which the spec says
  //
  //   > It is a Syntax Error if AssignmentTargetType of [the production] is not
  //   > simple.
  //
  //   It is also appropriate for checking if an identifier is valid and not
  //   defined elsewhere, like import declarations or function/class identifiers.
  //
  //   Examples where this is used include:
  //     a += …;
  //     import a from '…';
  //   where a is the node to be checked.
  //
  // - checkLValPattern() shall be used if the syntactic construct supports
  //   anything checkLValSimple() supports, as well as object and array
  //   destructuring patterns. This is generally appropriate for constructs for
  //   which the spec says
  //
  //   > It is a Syntax Error if [the production] is neither an ObjectLiteral nor
  //   > an ArrayLiteral and AssignmentTargetType of [the production] is not
  //   > simple.
  //
  //   Examples where this is used include:
  //     (a = …);
  //     const a = …;
  //     try { … } catch (a) { … }
  //   where a is the node to be checked.
  //
  // - checkLValInnerPattern() shall be used if the syntactic construct supports
  //   anything checkLValPattern() supports, as well as default assignment
  //   patterns, rest elements, and other constructs that may appear within an
  //   object or array destructuring pattern.
  //
  //   As a special case, function parameters also use checkLValInnerPattern(),
  //   as they also support defaults and rest constructs.
  //
  // These functions deliberately support both assignment and binding constructs,
  // as the logic for both is exceedingly similar. If the node is the target of
  // an assignment, then bindingType should be set to BIND_NONE. Otherwise, it
  // should be set to the appropriate BIND_* constant, like BIND_VAR or
  // BIND_LEXICAL.
  //
  // If the function is called with a non-BIND_NONE bindingType, then
  // additionally a checkClashes object may be specified to allow checking for
  // duplicate argument names. checkClashes is ignored if the provided construct
  // is an assignment (i.e., bindingType is BIND_NONE).

  pp$7.checkLValSimple = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    var isBind = bindingType !== BIND_NONE;

    switch (expr.type) {
    case "Identifier":
      if (this.strict && this.reservedWordsStrictBind.test(expr.name))
        { this.raiseRecoverable(expr.start, (isBind ? "Binding " : "Assigning to ") + expr.name + " in strict mode"); }
      if (isBind) {
        if (bindingType === BIND_LEXICAL && expr.name === "let")
          { this.raiseRecoverable(expr.start, "let is disallowed as a lexically bound name"); }
        if (checkClashes) {
          if (hasOwn(checkClashes, expr.name))
            { this.raiseRecoverable(expr.start, "Argument name clash"); }
          checkClashes[expr.name] = true;
        }
        if (bindingType !== BIND_OUTSIDE) { this.declareName(expr.name, bindingType, expr.start); }
      }
      break

    case "ChainExpression":
      this.raiseRecoverable(expr.start, "Optional chaining cannot appear in left-hand side");
      break

    case "MemberExpression":
      if (isBind) { this.raiseRecoverable(expr.start, "Binding member expression"); }
      break

    case "ParenthesizedExpression":
      if (isBind) { this.raiseRecoverable(expr.start, "Binding parenthesized expression"); }
      return this.checkLValSimple(expr.expression, bindingType, checkClashes)

    default:
      this.raise(expr.start, (isBind ? "Binding" : "Assigning to") + " rvalue");
    }
  };

  pp$7.checkLValPattern = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    switch (expr.type) {
    case "ObjectPattern":
      for (var i = 0, list = expr.properties; i < list.length; i += 1) {
        var prop = list[i];

      this.checkLValInnerPattern(prop, bindingType, checkClashes);
      }
      break

    case "ArrayPattern":
      for (var i$1 = 0, list$1 = expr.elements; i$1 < list$1.length; i$1 += 1) {
        var elem = list$1[i$1];

      if (elem) { this.checkLValInnerPattern(elem, bindingType, checkClashes); }
      }
      break

    default:
      this.checkLValSimple(expr, bindingType, checkClashes);
    }
  };

  pp$7.checkLValInnerPattern = function(expr, bindingType, checkClashes) {
    if ( bindingType === void 0 ) bindingType = BIND_NONE;

    switch (expr.type) {
    case "Property":
      // AssignmentProperty has type === "Property"
      this.checkLValInnerPattern(expr.value, bindingType, checkClashes);
      break

    case "AssignmentPattern":
      this.checkLValPattern(expr.left, bindingType, checkClashes);
      break

    case "RestElement":
      this.checkLValPattern(expr.argument, bindingType, checkClashes);
      break

    default:
      this.checkLValPattern(expr, bindingType, checkClashes);
    }
  };

  // The algorithm used to determine whether a regexp can appear at a
  // given point in the program is loosely based on sweet.js' approach.
  // See https://github.com/mozilla/sweet.js/wiki/design


  var TokContext = function TokContext(token, isExpr, preserveSpace, override, generator) {
    this.token = token;
    this.isExpr = !!isExpr;
    this.preserveSpace = !!preserveSpace;
    this.override = override;
    this.generator = !!generator;
  };

  var types = {
    b_stat: new TokContext("{", false),
    b_expr: new TokContext("{", true),
    b_tmpl: new TokContext("${", false),
    p_stat: new TokContext("(", false),
    p_expr: new TokContext("(", true),
    q_tmpl: new TokContext("`", true, true, function (p) { return p.tryReadTemplateToken(); }),
    f_stat: new TokContext("function", false),
    f_expr: new TokContext("function", true),
    f_expr_gen: new TokContext("function", true, false, null, true),
    f_gen: new TokContext("function", false, false, null, true)
  };

  var pp$6 = Parser.prototype;

  pp$6.initialContext = function() {
    return [types.b_stat]
  };

  pp$6.curContext = function() {
    return this.context[this.context.length - 1]
  };

  pp$6.braceIsBlock = function(prevType) {
    var parent = this.curContext();
    if (parent === types.f_expr || parent === types.f_stat)
      { return true }
    if (prevType === types$1.colon && (parent === types.b_stat || parent === types.b_expr))
      { return !parent.isExpr }

    // The check for `tt.name && exprAllowed` detects whether we are
    // after a `yield` or `of` construct. See the `updateContext` for
    // `tt.name`.
    if (prevType === types$1._return || prevType === types$1.name && this.exprAllowed)
      { return lineBreak.test(this.input.slice(this.lastTokEnd, this.start)) }
    if (prevType === types$1._else || prevType === types$1.semi || prevType === types$1.eof || prevType === types$1.parenR || prevType === types$1.arrow)
      { return true }
    if (prevType === types$1.braceL)
      { return parent === types.b_stat }
    if (prevType === types$1._var || prevType === types$1._const || prevType === types$1.name)
      { return false }
    return !this.exprAllowed
  };

  pp$6.inGeneratorContext = function() {
    for (var i = this.context.length - 1; i >= 1; i--) {
      var context = this.context[i];
      if (context.token === "function")
        { return context.generator }
    }
    return false
  };

  pp$6.updateContext = function(prevType) {
    var update, type = this.type;
    if (type.keyword && prevType === types$1.dot)
      { this.exprAllowed = false; }
    else if (update = type.updateContext)
      { update.call(this, prevType); }
    else
      { this.exprAllowed = type.beforeExpr; }
  };

  // Used to handle edge cases when token context could not be inferred correctly during tokenization phase

  pp$6.overrideContext = function(tokenCtx) {
    if (this.curContext() !== tokenCtx) {
      this.context[this.context.length - 1] = tokenCtx;
    }
  };

  // Token-specific context update code

  types$1.parenR.updateContext = types$1.braceR.updateContext = function() {
    if (this.context.length === 1) {
      this.exprAllowed = true;
      return
    }
    var out = this.context.pop();
    if (out === types.b_stat && this.curContext().token === "function") {
      out = this.context.pop();
    }
    this.exprAllowed = !out.isExpr;
  };

  types$1.braceL.updateContext = function(prevType) {
    this.context.push(this.braceIsBlock(prevType) ? types.b_stat : types.b_expr);
    this.exprAllowed = true;
  };

  types$1.dollarBraceL.updateContext = function() {
    this.context.push(types.b_tmpl);
    this.exprAllowed = true;
  };

  types$1.parenL.updateContext = function(prevType) {
    var statementParens = prevType === types$1._if || prevType === types$1._for || prevType === types$1._with || prevType === types$1._while;
    this.context.push(statementParens ? types.p_stat : types.p_expr);
    this.exprAllowed = true;
  };

  types$1.incDec.updateContext = function() {
    // tokExprAllowed stays unchanged
  };

  types$1._function.updateContext = types$1._class.updateContext = function(prevType) {
    if (prevType.beforeExpr && prevType !== types$1._else &&
        !(prevType === types$1.semi && this.curContext() !== types.p_stat) &&
        !(prevType === types$1._return && lineBreak.test(this.input.slice(this.lastTokEnd, this.start))) &&
        !((prevType === types$1.colon || prevType === types$1.braceL) && this.curContext() === types.b_stat))
      { this.context.push(types.f_expr); }
    else
      { this.context.push(types.f_stat); }
    this.exprAllowed = false;
  };

  types$1.colon.updateContext = function() {
    if (this.curContext().token === "function") { this.context.pop(); }
    this.exprAllowed = true;
  };

  types$1.backQuote.updateContext = function() {
    if (this.curContext() === types.q_tmpl)
      { this.context.pop(); }
    else
      { this.context.push(types.q_tmpl); }
    this.exprAllowed = false;
  };

  types$1.star.updateContext = function(prevType) {
    if (prevType === types$1._function) {
      var index = this.context.length - 1;
      if (this.context[index] === types.f_expr)
        { this.context[index] = types.f_expr_gen; }
      else
        { this.context[index] = types.f_gen; }
    }
    this.exprAllowed = true;
  };

  types$1.name.updateContext = function(prevType) {
    var allowed = false;
    if (this.options.ecmaVersion >= 6 && prevType !== types$1.dot) {
      if (this.value === "of" && !this.exprAllowed ||
          this.value === "yield" && this.inGeneratorContext())
        { allowed = true; }
    }
    this.exprAllowed = allowed;
  };

  // A recursive descent parser operates by defining functions for all
  // syntactic elements, and recursively calling those, each function
  // advancing the input stream and returning an AST node. Precedence
  // of constructs (for example, the fact that `!x[1]` means `!(x[1])`
  // instead of `(!x)[1]` is handled by the fact that the parser
  // function that parses unary prefix operators is called first, and
  // in turn calls the function that parses `[]` subscripts — that
  // way, it'll receive the node for `x[1]` already parsed, and wraps
  // *that* in the unary operator node.
  //
  // Acorn uses an [operator precedence parser][opp] to handle binary
  // operator precedence, because it is much more compact than using
  // the technique outlined above, which uses different, nesting
  // functions to specify precedence, for all of the ten binary
  // precedence levels that JavaScript defines.
  //
  // [opp]: http://en.wikipedia.org/wiki/Operator-precedence_parser


  var pp$5 = Parser.prototype;

  // Check if property name clashes with already added.
  // Object/class getters and setters are not allowed to clash —
  // either with each other or with an init property — and in
  // strict mode, init properties are also not allowed to be repeated.

  pp$5.checkPropClash = function(prop, propHash, refDestructuringErrors) {
    if (this.options.ecmaVersion >= 9 && prop.type === "SpreadElement")
      { return }
    if (this.options.ecmaVersion >= 6 && (prop.computed || prop.method || prop.shorthand))
      { return }
    var key = prop.key;
    var name;
    switch (key.type) {
    case "Identifier": name = key.name; break
    case "Literal": name = String(key.value); break
    default: return
    }
    var kind = prop.kind;
    if (this.options.ecmaVersion >= 6) {
      if (name === "__proto__" && kind === "init") {
        if (propHash.proto) {
          if (refDestructuringErrors) {
            if (refDestructuringErrors.doubleProto < 0) {
              refDestructuringErrors.doubleProto = key.start;
            }
          } else {
            this.raiseRecoverable(key.start, "Redefinition of __proto__ property");
          }
        }
        propHash.proto = true;
      }
      return
    }
    name = "$" + name;
    var other = propHash[name];
    if (other) {
      var redefinition;
      if (kind === "init") {
        redefinition = this.strict && other.init || other.get || other.set;
      } else {
        redefinition = other.init || other[kind];
      }
      if (redefinition)
        { this.raiseRecoverable(key.start, "Redefinition of property"); }
    } else {
      other = propHash[name] = {
        init: false,
        get: false,
        set: false
      };
    }
    other[kind] = true;
  };

  // ### Expression parsing

  // These nest, from the most general expression type at the top to
  // 'atomic', nondivisible expression types at the bottom. Most of
  // the functions will simply let the function(s) below them parse,
  // and, *if* the syntactic construct they handle is present, wrap
  // the AST node that the inner parser gave them in another node.

  // Parse a full expression. The optional arguments are used to
  // forbid the `in` operator (in for loops initalization expressions)
  // and provide reference for storing '=' operator inside shorthand
  // property assignment in contexts where both object expression
  // and object pattern might appear (so it's possible to raise
  // delayed syntax error at correct position).

  pp$5.parseExpression = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseMaybeAssign(forInit, refDestructuringErrors);
    if (this.type === types$1.comma) {
      var node = this.startNodeAt(startPos, startLoc);
      node.expressions = [expr];
      while (this.eat(types$1.comma)) { node.expressions.push(this.parseMaybeAssign(forInit, refDestructuringErrors)); }
      return this.finishNode(node, "SequenceExpression")
    }
    return expr
  };

  // Parse an assignment expression. This includes applications of
  // operators like `+=`.

  pp$5.parseMaybeAssign = function(forInit, refDestructuringErrors, afterLeftParse) {
    if (this.isContextual("yield")) {
      if (this.inGenerator) { return this.parseYield(forInit) }
      // The tokenizer will assume an expression is allowed after
      // `yield`, but this isn't that kind of yield
      else { this.exprAllowed = false; }
    }

    var ownDestructuringErrors = false, oldParenAssign = -1, oldTrailingComma = -1, oldDoubleProto = -1;
    if (refDestructuringErrors) {
      oldParenAssign = refDestructuringErrors.parenthesizedAssign;
      oldTrailingComma = refDestructuringErrors.trailingComma;
      oldDoubleProto = refDestructuringErrors.doubleProto;
      refDestructuringErrors.parenthesizedAssign = refDestructuringErrors.trailingComma = -1;
    } else {
      refDestructuringErrors = new DestructuringErrors;
      ownDestructuringErrors = true;
    }

    var startPos = this.start, startLoc = this.startLoc;
    if (this.type === types$1.parenL || this.type === types$1.name) {
      this.potentialArrowAt = this.start;
      this.potentialArrowInForAwait = forInit === "await";
    }
    var left = this.parseMaybeConditional(forInit, refDestructuringErrors);
    if (afterLeftParse) { left = afterLeftParse.call(this, left, startPos, startLoc); }
    if (this.type.isAssign) {
      var node = this.startNodeAt(startPos, startLoc);
      node.operator = this.value;
      if (this.type === types$1.eq)
        { left = this.toAssignable(left, false, refDestructuringErrors); }
      if (!ownDestructuringErrors) {
        refDestructuringErrors.parenthesizedAssign = refDestructuringErrors.trailingComma = refDestructuringErrors.doubleProto = -1;
      }
      if (refDestructuringErrors.shorthandAssign >= left.start)
        { refDestructuringErrors.shorthandAssign = -1; } // reset because shorthand default was used correctly
      if (this.type === types$1.eq)
        { this.checkLValPattern(left); }
      else
        { this.checkLValSimple(left); }
      node.left = left;
      this.next();
      node.right = this.parseMaybeAssign(forInit);
      if (oldDoubleProto > -1) { refDestructuringErrors.doubleProto = oldDoubleProto; }
      return this.finishNode(node, "AssignmentExpression")
    } else {
      if (ownDestructuringErrors) { this.checkExpressionErrors(refDestructuringErrors, true); }
    }
    if (oldParenAssign > -1) { refDestructuringErrors.parenthesizedAssign = oldParenAssign; }
    if (oldTrailingComma > -1) { refDestructuringErrors.trailingComma = oldTrailingComma; }
    return left
  };

  // Parse a ternary conditional (`?:`) operator.

  pp$5.parseMaybeConditional = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseExprOps(forInit, refDestructuringErrors);
    if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
    if (this.eat(types$1.question)) {
      var node = this.startNodeAt(startPos, startLoc);
      node.test = expr;
      node.consequent = this.parseMaybeAssign();
      this.expect(types$1.colon);
      node.alternate = this.parseMaybeAssign(forInit);
      return this.finishNode(node, "ConditionalExpression")
    }
    return expr
  };

  // Start the precedence parser.

  pp$5.parseExprOps = function(forInit, refDestructuringErrors) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseMaybeUnary(refDestructuringErrors, false, false, forInit);
    if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
    return expr.start === startPos && expr.type === "ArrowFunctionExpression" ? expr : this.parseExprOp(expr, startPos, startLoc, -1, forInit)
  };

  // Parse binary operators with the operator precedence parsing
  // algorithm. `left` is the left-hand side of the operator.
  // `minPrec` provides context that allows the function to stop and
  // defer further parser to one of its callers when it encounters an
  // operator that has a lower precedence than the set it is parsing.

  pp$5.parseExprOp = function(left, leftStartPos, leftStartLoc, minPrec, forInit) {
    var prec = this.type.binop;
    if (prec != null && (!forInit || this.type !== types$1._in)) {
      if (prec > minPrec) {
        var logical = this.type === types$1.logicalOR || this.type === types$1.logicalAND;
        var coalesce = this.type === types$1.coalesce;
        if (coalesce) {
          // Handle the precedence of `tt.coalesce` as equal to the range of logical expressions.
          // In other words, `node.right` shouldn't contain logical expressions in order to check the mixed error.
          prec = types$1.logicalAND.binop;
        }
        var op = this.value;
        this.next();
        var startPos = this.start, startLoc = this.startLoc;
        var right = this.parseExprOp(this.parseMaybeUnary(null, false, false, forInit), startPos, startLoc, prec, forInit);
        var node = this.buildBinary(leftStartPos, leftStartLoc, left, right, op, logical || coalesce);
        if ((logical && this.type === types$1.coalesce) || (coalesce && (this.type === types$1.logicalOR || this.type === types$1.logicalAND))) {
          this.raiseRecoverable(this.start, "Logical expressions and coalesce expressions cannot be mixed. Wrap either by parentheses");
        }
        return this.parseExprOp(node, leftStartPos, leftStartLoc, minPrec, forInit)
      }
    }
    return left
  };

  pp$5.buildBinary = function(startPos, startLoc, left, right, op, logical) {
    if (right.type === "PrivateIdentifier") { this.raise(right.start, "Private identifier can only be left side of binary expression"); }
    var node = this.startNodeAt(startPos, startLoc);
    node.left = left;
    node.operator = op;
    node.right = right;
    return this.finishNode(node, logical ? "LogicalExpression" : "BinaryExpression")
  };

  // Parse unary operators, both prefix and postfix.

  pp$5.parseMaybeUnary = function(refDestructuringErrors, sawUnary, incDec, forInit) {
    var startPos = this.start, startLoc = this.startLoc, expr;
    if (this.isContextual("await") && this.canAwait) {
      expr = this.parseAwait(forInit);
      sawUnary = true;
    } else if (this.type.prefix) {
      var node = this.startNode(), update = this.type === types$1.incDec;
      node.operator = this.value;
      node.prefix = true;
      this.next();
      node.argument = this.parseMaybeUnary(null, true, update, forInit);
      this.checkExpressionErrors(refDestructuringErrors, true);
      if (update) { this.checkLValSimple(node.argument); }
      else if (this.strict && node.operator === "delete" && isLocalVariableAccess(node.argument))
        { this.raiseRecoverable(node.start, "Deleting local variable in strict mode"); }
      else if (node.operator === "delete" && isPrivateFieldAccess(node.argument))
        { this.raiseRecoverable(node.start, "Private fields can not be deleted"); }
      else { sawUnary = true; }
      expr = this.finishNode(node, update ? "UpdateExpression" : "UnaryExpression");
    } else if (!sawUnary && this.type === types$1.privateId) {
      if ((forInit || this.privateNameStack.length === 0) && this.options.checkPrivateFields) { this.unexpected(); }
      expr = this.parsePrivateIdent();
      // only could be private fields in 'in', such as #x in obj
      if (this.type !== types$1._in) { this.unexpected(); }
    } else {
      expr = this.parseExprSubscripts(refDestructuringErrors, forInit);
      if (this.checkExpressionErrors(refDestructuringErrors)) { return expr }
      while (this.type.postfix && !this.canInsertSemicolon()) {
        var node$1 = this.startNodeAt(startPos, startLoc);
        node$1.operator = this.value;
        node$1.prefix = false;
        node$1.argument = expr;
        this.checkLValSimple(expr);
        this.next();
        expr = this.finishNode(node$1, "UpdateExpression");
      }
    }

    if (!incDec && this.eat(types$1.starstar)) {
      if (sawUnary)
        { this.unexpected(this.lastTokStart); }
      else
        { return this.buildBinary(startPos, startLoc, expr, this.parseMaybeUnary(null, false, false, forInit), "**", false) }
    } else {
      return expr
    }
  };

  function isLocalVariableAccess(node) {
    return (
      node.type === "Identifier" ||
      node.type === "ParenthesizedExpression" && isLocalVariableAccess(node.expression)
    )
  }

  function isPrivateFieldAccess(node) {
    return (
      node.type === "MemberExpression" && node.property.type === "PrivateIdentifier" ||
      node.type === "ChainExpression" && isPrivateFieldAccess(node.expression) ||
      node.type === "ParenthesizedExpression" && isPrivateFieldAccess(node.expression)
    )
  }

  // Parse call, dot, and `[]`-subscript expressions.

  pp$5.parseExprSubscripts = function(refDestructuringErrors, forInit) {
    var startPos = this.start, startLoc = this.startLoc;
    var expr = this.parseExprAtom(refDestructuringErrors, forInit);
    if (expr.type === "ArrowFunctionExpression" && this.input.slice(this.lastTokStart, this.lastTokEnd) !== ")")
      { return expr }
    var result = this.parseSubscripts(expr, startPos, startLoc, false, forInit);
    if (refDestructuringErrors && result.type === "MemberExpression") {
      if (refDestructuringErrors.parenthesizedAssign >= result.start) { refDestructuringErrors.parenthesizedAssign = -1; }
      if (refDestructuringErrors.parenthesizedBind >= result.start) { refDestructuringErrors.parenthesizedBind = -1; }
      if (refDestructuringErrors.trailingComma >= result.start) { refDestructuringErrors.trailingComma = -1; }
    }
    return result
  };

  pp$5.parseSubscripts = function(base, startPos, startLoc, noCalls, forInit) {
    var maybeAsyncArrow = this.options.ecmaVersion >= 8 && base.type === "Identifier" && base.name === "async" &&
        this.lastTokEnd === base.end && !this.canInsertSemicolon() && base.end - base.start === 5 &&
        this.potentialArrowAt === base.start;
    var optionalChained = false;

    while (true) {
      var element = this.parseSubscript(base, startPos, startLoc, noCalls, maybeAsyncArrow, optionalChained, forInit);

      if (element.optional) { optionalChained = true; }
      if (element === base || element.type === "ArrowFunctionExpression") {
        if (optionalChained) {
          var chainNode = this.startNodeAt(startPos, startLoc);
          chainNode.expression = element;
          element = this.finishNode(chainNode, "ChainExpression");
        }
        return element
      }

      base = element;
    }
  };

  pp$5.shouldParseAsyncArrow = function() {
    return !this.canInsertSemicolon() && this.eat(types$1.arrow)
  };

  pp$5.parseSubscriptAsyncArrow = function(startPos, startLoc, exprList, forInit) {
    return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), exprList, true, forInit)
  };

  pp$5.parseSubscript = function(base, startPos, startLoc, noCalls, maybeAsyncArrow, optionalChained, forInit) {
    var optionalSupported = this.options.ecmaVersion >= 11;
    var optional = optionalSupported && this.eat(types$1.questionDot);
    if (noCalls && optional) { this.raise(this.lastTokStart, "Optional chaining cannot appear in the callee of new expressions"); }

    var computed = this.eat(types$1.bracketL);
    if (computed || (optional && this.type !== types$1.parenL && this.type !== types$1.backQuote) || this.eat(types$1.dot)) {
      var node = this.startNodeAt(startPos, startLoc);
      node.object = base;
      if (computed) {
        node.property = this.parseExpression();
        this.expect(types$1.bracketR);
      } else if (this.type === types$1.privateId && base.type !== "Super") {
        node.property = this.parsePrivateIdent();
      } else {
        node.property = this.parseIdent(this.options.allowReserved !== "never");
      }
      node.computed = !!computed;
      if (optionalSupported) {
        node.optional = optional;
      }
      base = this.finishNode(node, "MemberExpression");
    } else if (!noCalls && this.eat(types$1.parenL)) {
      var refDestructuringErrors = new DestructuringErrors, oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;
      this.yieldPos = 0;
      this.awaitPos = 0;
      this.awaitIdentPos = 0;
      var exprList = this.parseExprList(types$1.parenR, this.options.ecmaVersion >= 8, false, refDestructuringErrors);
      if (maybeAsyncArrow && !optional && this.shouldParseAsyncArrow()) {
        this.checkPatternErrors(refDestructuringErrors, false);
        this.checkYieldAwaitInDefaultParams();
        if (this.awaitIdentPos > 0)
          { this.raise(this.awaitIdentPos, "Cannot use 'await' as identifier inside an async function"); }
        this.yieldPos = oldYieldPos;
        this.awaitPos = oldAwaitPos;
        this.awaitIdentPos = oldAwaitIdentPos;
        return this.parseSubscriptAsyncArrow(startPos, startLoc, exprList, forInit)
      }
      this.checkExpressionErrors(refDestructuringErrors, true);
      this.yieldPos = oldYieldPos || this.yieldPos;
      this.awaitPos = oldAwaitPos || this.awaitPos;
      this.awaitIdentPos = oldAwaitIdentPos || this.awaitIdentPos;
      var node$1 = this.startNodeAt(startPos, startLoc);
      node$1.callee = base;
      node$1.arguments = exprList;
      if (optionalSupported) {
        node$1.optional = optional;
      }
      base = this.finishNode(node$1, "CallExpression");
    } else if (this.type === types$1.backQuote) {
      if (optional || optionalChained) {
        this.raise(this.start, "Optional chaining cannot appear in the tag of tagged template expressions");
      }
      var node$2 = this.startNodeAt(startPos, startLoc);
      node$2.tag = base;
      node$2.quasi = this.parseTemplate({isTagged: true});
      base = this.finishNode(node$2, "TaggedTemplateExpression");
    }
    return base
  };

  // Parse an atomic expression — either a single token that is an
  // expression, an expression started by a keyword like `function` or
  // `new`, or an expression wrapped in punctuation like `()`, `[]`,
  // or `{}`.

  pp$5.parseExprAtom = function(refDestructuringErrors, forInit, forNew) {
    // If a division operator appears in an expression position, the
    // tokenizer got confused, and we force it to read a regexp instead.
    if (this.type === types$1.slash) { this.readRegexp(); }

    var node, canBeArrow = this.potentialArrowAt === this.start;
    switch (this.type) {
    case types$1._super:
      if (!this.allowSuper)
        { this.raise(this.start, "'super' keyword outside a method"); }
      node = this.startNode();
      this.next();
      if (this.type === types$1.parenL && !this.allowDirectSuper)
        { this.raise(node.start, "super() call outside constructor of a subclass"); }
      // The `super` keyword can appear at below:
      // SuperProperty:
      //     super [ Expression ]
      //     super . IdentifierName
      // SuperCall:
      //     super ( Arguments )
      if (this.type !== types$1.dot && this.type !== types$1.bracketL && this.type !== types$1.parenL)
        { this.unexpected(); }
      return this.finishNode(node, "Super")

    case types$1._this:
      node = this.startNode();
      this.next();
      return this.finishNode(node, "ThisExpression")

    case types$1.name:
      var startPos = this.start, startLoc = this.startLoc, containsEsc = this.containsEsc;
      var id = this.parseIdent(false);
      if (this.options.ecmaVersion >= 8 && !containsEsc && id.name === "async" && !this.canInsertSemicolon() && this.eat(types$1._function)) {
        this.overrideContext(types.f_expr);
        return this.parseFunction(this.startNodeAt(startPos, startLoc), 0, false, true, forInit)
      }
      if (canBeArrow && !this.canInsertSemicolon()) {
        if (this.eat(types$1.arrow))
          { return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), [id], false, forInit) }
        if (this.options.ecmaVersion >= 8 && id.name === "async" && this.type === types$1.name && !containsEsc &&
            (!this.potentialArrowInForAwait || this.value !== "of" || this.containsEsc)) {
          id = this.parseIdent(false);
          if (this.canInsertSemicolon() || !this.eat(types$1.arrow))
            { this.unexpected(); }
          return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), [id], true, forInit)
        }
      }
      return id

    case types$1.regexp:
      var value = this.value;
      node = this.parseLiteral(value.value);
      node.regex = {pattern: value.pattern, flags: value.flags};
      return node

    case types$1.num: case types$1.string:
      return this.parseLiteral(this.value)

    case types$1._null: case types$1._true: case types$1._false:
      node = this.startNode();
      node.value = this.type === types$1._null ? null : this.type === types$1._true;
      node.raw = this.type.keyword;
      this.next();
      return this.finishNode(node, "Literal")

    case types$1.parenL:
      var start = this.start, expr = this.parseParenAndDistinguishExpression(canBeArrow, forInit);
      if (refDestructuringErrors) {
        if (refDestructuringErrors.parenthesizedAssign < 0 && !this.isSimpleAssignTarget(expr))
          { refDestructuringErrors.parenthesizedAssign = start; }
        if (refDestructuringErrors.parenthesizedBind < 0)
          { refDestructuringErrors.parenthesizedBind = start; }
      }
      return expr

    case types$1.bracketL:
      node = this.startNode();
      this.next();
      node.elements = this.parseExprList(types$1.bracketR, true, true, refDestructuringErrors);
      return this.finishNode(node, "ArrayExpression")

    case types$1.braceL:
      this.overrideContext(types.b_expr);
      return this.parseObj(false, refDestructuringErrors)

    case types$1._function:
      node = this.startNode();
      this.next();
      return this.parseFunction(node, 0)

    case types$1._class:
      return this.parseClass(this.startNode(), false)

    case types$1._new:
      return this.parseNew()

    case types$1.backQuote:
      return this.parseTemplate()

    case types$1._import:
      if (this.options.ecmaVersion >= 11) {
        return this.parseExprImport(forNew)
      } else {
        return this.unexpected()
      }

    default:
      return this.parseExprAtomDefault()
    }
  };

  pp$5.parseExprAtomDefault = function() {
    this.unexpected();
  };

  pp$5.parseExprImport = function(forNew) {
    var node = this.startNode();

    // Consume `import` as an identifier for `import.meta`.
    // Because `this.parseIdent(true)` doesn't check escape sequences, it needs the check of `this.containsEsc`.
    if (this.containsEsc) { this.raiseRecoverable(this.start, "Escape sequence in keyword import"); }
    this.next();

    if (this.type === types$1.parenL && !forNew) {
      return this.parseDynamicImport(node)
    } else if (this.type === types$1.dot) {
      var meta = this.startNodeAt(node.start, node.loc && node.loc.start);
      meta.name = "import";
      node.meta = this.finishNode(meta, "Identifier");
      return this.parseImportMeta(node)
    } else {
      this.unexpected();
    }
  };

  pp$5.parseDynamicImport = function(node) {
    this.next(); // skip `(`

    // Parse node.source.
    node.source = this.parseMaybeAssign();

    if (this.options.ecmaVersion >= 16) {
      if (!this.eat(types$1.parenR)) {
        this.expect(types$1.comma);
        if (!this.afterTrailingComma(types$1.parenR)) {
          node.options = this.parseMaybeAssign();
          if (!this.eat(types$1.parenR)) {
            this.expect(types$1.comma);
            if (!this.afterTrailingComma(types$1.parenR)) {
              this.unexpected();
            }
          }
        } else {
          node.options = null;
        }
      } else {
        node.options = null;
      }
    } else {
      // Verify ending.
      if (!this.eat(types$1.parenR)) {
        var errorPos = this.start;
        if (this.eat(types$1.comma) && this.eat(types$1.parenR)) {
          this.raiseRecoverable(errorPos, "Trailing comma is not allowed in import()");
        } else {
          this.unexpected(errorPos);
        }
      }
    }

    return this.finishNode(node, "ImportExpression")
  };

  pp$5.parseImportMeta = function(node) {
    this.next(); // skip `.`

    var containsEsc = this.containsEsc;
    node.property = this.parseIdent(true);

    if (node.property.name !== "meta")
      { this.raiseRecoverable(node.property.start, "The only valid meta property for import is 'import.meta'"); }
    if (containsEsc)
      { this.raiseRecoverable(node.start, "'import.meta' must not contain escaped characters"); }
    if (this.options.sourceType !== "module" && !this.options.allowImportExportEverywhere)
      { this.raiseRecoverable(node.start, "Cannot use 'import.meta' outside a module"); }

    return this.finishNode(node, "MetaProperty")
  };

  pp$5.parseLiteral = function(value) {
    var node = this.startNode();
    node.value = value;
    node.raw = this.input.slice(this.start, this.end);
    if (node.raw.charCodeAt(node.raw.length - 1) === 110)
      { node.bigint = node.value != null ? node.value.toString() : node.raw.slice(0, -1).replace(/_/g, ""); }
    this.next();
    return this.finishNode(node, "Literal")
  };

  pp$5.parseParenExpression = function() {
    this.expect(types$1.parenL);
    var val = this.parseExpression();
    this.expect(types$1.parenR);
    return val
  };

  pp$5.shouldParseArrow = function(exprList) {
    return !this.canInsertSemicolon()
  };

  pp$5.parseParenAndDistinguishExpression = function(canBeArrow, forInit) {
    var startPos = this.start, startLoc = this.startLoc, val, allowTrailingComma = this.options.ecmaVersion >= 8;
    if (this.options.ecmaVersion >= 6) {
      this.next();

      var innerStartPos = this.start, innerStartLoc = this.startLoc;
      var exprList = [], first = true, lastIsComma = false;
      var refDestructuringErrors = new DestructuringErrors, oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, spreadStart;
      this.yieldPos = 0;
      this.awaitPos = 0;
      // Do not save awaitIdentPos to allow checking awaits nested in parameters
      while (this.type !== types$1.parenR) {
        first ? first = false : this.expect(types$1.comma);
        if (allowTrailingComma && this.afterTrailingComma(types$1.parenR, true)) {
          lastIsComma = true;
          break
        } else if (this.type === types$1.ellipsis) {
          spreadStart = this.start;
          exprList.push(this.parseParenItem(this.parseRestBinding()));
          if (this.type === types$1.comma) {
            this.raiseRecoverable(
              this.start,
              "Comma is not permitted after the rest element"
            );
          }
          break
        } else {
          exprList.push(this.parseMaybeAssign(false, refDestructuringErrors, this.parseParenItem));
        }
      }
      var innerEndPos = this.lastTokEnd, innerEndLoc = this.lastTokEndLoc;
      this.expect(types$1.parenR);

      if (canBeArrow && this.shouldParseArrow(exprList) && this.eat(types$1.arrow)) {
        this.checkPatternErrors(refDestructuringErrors, false);
        this.checkYieldAwaitInDefaultParams();
        this.yieldPos = oldYieldPos;
        this.awaitPos = oldAwaitPos;
        return this.parseParenArrowList(startPos, startLoc, exprList, forInit)
      }

      if (!exprList.length || lastIsComma) { this.unexpected(this.lastTokStart); }
      if (spreadStart) { this.unexpected(spreadStart); }
      this.checkExpressionErrors(refDestructuringErrors, true);
      this.yieldPos = oldYieldPos || this.yieldPos;
      this.awaitPos = oldAwaitPos || this.awaitPos;

      if (exprList.length > 1) {
        val = this.startNodeAt(innerStartPos, innerStartLoc);
        val.expressions = exprList;
        this.finishNodeAt(val, "SequenceExpression", innerEndPos, innerEndLoc);
      } else {
        val = exprList[0];
      }
    } else {
      val = this.parseParenExpression();
    }

    if (this.options.preserveParens) {
      var par = this.startNodeAt(startPos, startLoc);
      par.expression = val;
      return this.finishNode(par, "ParenthesizedExpression")
    } else {
      return val
    }
  };

  pp$5.parseParenItem = function(item) {
    return item
  };

  pp$5.parseParenArrowList = function(startPos, startLoc, exprList, forInit) {
    return this.parseArrowExpression(this.startNodeAt(startPos, startLoc), exprList, false, forInit)
  };

  // New's precedence is slightly tricky. It must allow its argument to
  // be a `[]` or dot subscript expression, but not a call — at least,
  // not without wrapping it in parentheses. Thus, it uses the noCalls
  // argument to parseSubscripts to prevent it from consuming the
  // argument list.

  var empty = [];

  pp$5.parseNew = function() {
    if (this.containsEsc) { this.raiseRecoverable(this.start, "Escape sequence in keyword new"); }
    var node = this.startNode();
    this.next();
    if (this.options.ecmaVersion >= 6 && this.type === types$1.dot) {
      var meta = this.startNodeAt(node.start, node.loc && node.loc.start);
      meta.name = "new";
      node.meta = this.finishNode(meta, "Identifier");
      this.next();
      var containsEsc = this.containsEsc;
      node.property = this.parseIdent(true);
      if (node.property.name !== "target")
        { this.raiseRecoverable(node.property.start, "The only valid meta property for new is 'new.target'"); }
      if (containsEsc)
        { this.raiseRecoverable(node.start, "'new.target' must not contain escaped characters"); }
      if (!this.allowNewDotTarget)
        { this.raiseRecoverable(node.start, "'new.target' can only be used in functions and class static block"); }
      return this.finishNode(node, "MetaProperty")
    }
    var startPos = this.start, startLoc = this.startLoc;
    node.callee = this.parseSubscripts(this.parseExprAtom(null, false, true), startPos, startLoc, true, false);
    if (this.eat(types$1.parenL)) { node.arguments = this.parseExprList(types$1.parenR, this.options.ecmaVersion >= 8, false); }
    else { node.arguments = empty; }
    return this.finishNode(node, "NewExpression")
  };

  // Parse template expression.

  pp$5.parseTemplateElement = function(ref) {
    var isTagged = ref.isTagged;

    var elem = this.startNode();
    if (this.type === types$1.invalidTemplate) {
      if (!isTagged) {
        this.raiseRecoverable(this.start, "Bad escape sequence in untagged template literal");
      }
      elem.value = {
        raw: this.value.replace(/\r\n?/g, "\n"),
        cooked: null
      };
    } else {
      elem.value = {
        raw: this.input.slice(this.start, this.end).replace(/\r\n?/g, "\n"),
        cooked: this.value
      };
    }
    this.next();
    elem.tail = this.type === types$1.backQuote;
    return this.finishNode(elem, "TemplateElement")
  };

  pp$5.parseTemplate = function(ref) {
    if ( ref === void 0 ) ref = {};
    var isTagged = ref.isTagged; if ( isTagged === void 0 ) isTagged = false;

    var node = this.startNode();
    this.next();
    node.expressions = [];
    var curElt = this.parseTemplateElement({isTagged: isTagged});
    node.quasis = [curElt];
    while (!curElt.tail) {
      if (this.type === types$1.eof) { this.raise(this.pos, "Unterminated template literal"); }
      this.expect(types$1.dollarBraceL);
      node.expressions.push(this.parseExpression());
      this.expect(types$1.braceR);
      node.quasis.push(curElt = this.parseTemplateElement({isTagged: isTagged}));
    }
    this.next();
    return this.finishNode(node, "TemplateLiteral")
  };

  pp$5.isAsyncProp = function(prop) {
    return !prop.computed && prop.key.type === "Identifier" && prop.key.name === "async" &&
      (this.type === types$1.name || this.type === types$1.num || this.type === types$1.string || this.type === types$1.bracketL || this.type.keyword || (this.options.ecmaVersion >= 9 && this.type === types$1.star)) &&
      !lineBreak.test(this.input.slice(this.lastTokEnd, this.start))
  };

  // Parse an object literal or binding pattern.

  pp$5.parseObj = function(isPattern, refDestructuringErrors) {
    var node = this.startNode(), first = true, propHash = {};
    node.properties = [];
    this.next();
    while (!this.eat(types$1.braceR)) {
      if (!first) {
        this.expect(types$1.comma);
        if (this.options.ecmaVersion >= 5 && this.afterTrailingComma(types$1.braceR)) { break }
      } else { first = false; }

      var prop = this.parseProperty(isPattern, refDestructuringErrors);
      if (!isPattern) { this.checkPropClash(prop, propHash, refDestructuringErrors); }
      node.properties.push(prop);
    }
    return this.finishNode(node, isPattern ? "ObjectPattern" : "ObjectExpression")
  };

  pp$5.parseProperty = function(isPattern, refDestructuringErrors) {
    var prop = this.startNode(), isGenerator, isAsync, startPos, startLoc;
    if (this.options.ecmaVersion >= 9 && this.eat(types$1.ellipsis)) {
      if (isPattern) {
        prop.argument = this.parseIdent(false);
        if (this.type === types$1.comma) {
          this.raiseRecoverable(this.start, "Comma is not permitted after the rest element");
        }
        return this.finishNode(prop, "RestElement")
      }
      // Parse argument.
      prop.argument = this.parseMaybeAssign(false, refDestructuringErrors);
      // To disallow trailing comma via `this.toAssignable()`.
      if (this.type === types$1.comma && refDestructuringErrors && refDestructuringErrors.trailingComma < 0) {
        refDestructuringErrors.trailingComma = this.start;
      }
      // Finish
      return this.finishNode(prop, "SpreadElement")
    }
    if (this.options.ecmaVersion >= 6) {
      prop.method = false;
      prop.shorthand = false;
      if (isPattern || refDestructuringErrors) {
        startPos = this.start;
        startLoc = this.startLoc;
      }
      if (!isPattern)
        { isGenerator = this.eat(types$1.star); }
    }
    var containsEsc = this.containsEsc;
    this.parsePropertyName(prop);
    if (!isPattern && !containsEsc && this.options.ecmaVersion >= 8 && !isGenerator && this.isAsyncProp(prop)) {
      isAsync = true;
      isGenerator = this.options.ecmaVersion >= 9 && this.eat(types$1.star);
      this.parsePropertyName(prop);
    } else {
      isAsync = false;
    }
    this.parsePropertyValue(prop, isPattern, isGenerator, isAsync, startPos, startLoc, refDestructuringErrors, containsEsc);
    return this.finishNode(prop, "Property")
  };

  pp$5.parseGetterSetter = function(prop) {
    var kind = prop.key.name;
    this.parsePropertyName(prop);
    prop.value = this.parseMethod(false);
    prop.kind = kind;
    var paramCount = prop.kind === "get" ? 0 : 1;
    if (prop.value.params.length !== paramCount) {
      var start = prop.value.start;
      if (prop.kind === "get")
        { this.raiseRecoverable(start, "getter should have no params"); }
      else
        { this.raiseRecoverable(start, "setter should have exactly one param"); }
    } else {
      if (prop.kind === "set" && prop.value.params[0].type === "RestElement")
        { this.raiseRecoverable(prop.value.params[0].start, "Setter cannot use rest params"); }
    }
  };

  pp$5.parsePropertyValue = function(prop, isPattern, isGenerator, isAsync, startPos, startLoc, refDestructuringErrors, containsEsc) {
    if ((isGenerator || isAsync) && this.type === types$1.colon)
      { this.unexpected(); }

    if (this.eat(types$1.colon)) {
      prop.value = isPattern ? this.parseMaybeDefault(this.start, this.startLoc) : this.parseMaybeAssign(false, refDestructuringErrors);
      prop.kind = "init";
    } else if (this.options.ecmaVersion >= 6 && this.type === types$1.parenL) {
      if (isPattern) { this.unexpected(); }
      prop.method = true;
      prop.value = this.parseMethod(isGenerator, isAsync);
      prop.kind = "init";
    } else if (!isPattern && !containsEsc &&
               this.options.ecmaVersion >= 5 && !prop.computed && prop.key.type === "Identifier" &&
               (prop.key.name === "get" || prop.key.name === "set") &&
               (this.type !== types$1.comma && this.type !== types$1.braceR && this.type !== types$1.eq)) {
      if (isGenerator || isAsync) { this.unexpected(); }
      this.parseGetterSetter(prop);
    } else if (this.options.ecmaVersion >= 6 && !prop.computed && prop.key.type === "Identifier") {
      if (isGenerator || isAsync) { this.unexpected(); }
      this.checkUnreserved(prop.key);
      if (prop.key.name === "await" && !this.awaitIdentPos)
        { this.awaitIdentPos = startPos; }
      if (isPattern) {
        prop.value = this.parseMaybeDefault(startPos, startLoc, this.copyNode(prop.key));
      } else if (this.type === types$1.eq && refDestructuringErrors) {
        if (refDestructuringErrors.shorthandAssign < 0)
          { refDestructuringErrors.shorthandAssign = this.start; }
        prop.value = this.parseMaybeDefault(startPos, startLoc, this.copyNode(prop.key));
      } else {
        prop.value = this.copyNode(prop.key);
      }
      prop.kind = "init";
      prop.shorthand = true;
    } else { this.unexpected(); }
  };

  pp$5.parsePropertyName = function(prop) {
    if (this.options.ecmaVersion >= 6) {
      if (this.eat(types$1.bracketL)) {
        prop.computed = true;
        prop.key = this.parseMaybeAssign();
        this.expect(types$1.bracketR);
        return prop.key
      } else {
        prop.computed = false;
      }
    }
    return prop.key = this.type === types$1.num || this.type === types$1.string ? this.parseExprAtom() : this.parseIdent(this.options.allowReserved !== "never")
  };

  // Initialize empty function node.

  pp$5.initFunction = function(node) {
    node.id = null;
    if (this.options.ecmaVersion >= 6) { node.generator = node.expression = false; }
    if (this.options.ecmaVersion >= 8) { node.async = false; }
  };

  // Parse object or class method.

  pp$5.parseMethod = function(isGenerator, isAsync, allowDirectSuper) {
    var node = this.startNode(), oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;

    this.initFunction(node);
    if (this.options.ecmaVersion >= 6)
      { node.generator = isGenerator; }
    if (this.options.ecmaVersion >= 8)
      { node.async = !!isAsync; }

    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;
    this.enterScope(functionFlags(isAsync, node.generator) | SCOPE_SUPER | (allowDirectSuper ? SCOPE_DIRECT_SUPER : 0));

    this.expect(types$1.parenL);
    node.params = this.parseBindingList(types$1.parenR, false, this.options.ecmaVersion >= 8);
    this.checkYieldAwaitInDefaultParams();
    this.parseFunctionBody(node, false, true, false);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, "FunctionExpression")
  };

  // Parse arrow function expression with given parameters.

  pp$5.parseArrowExpression = function(node, params, isAsync, forInit) {
    var oldYieldPos = this.yieldPos, oldAwaitPos = this.awaitPos, oldAwaitIdentPos = this.awaitIdentPos;

    this.enterScope(functionFlags(isAsync, false) | SCOPE_ARROW);
    this.initFunction(node);
    if (this.options.ecmaVersion >= 8) { node.async = !!isAsync; }

    this.yieldPos = 0;
    this.awaitPos = 0;
    this.awaitIdentPos = 0;

    node.params = this.toAssignableList(params, true);
    this.parseFunctionBody(node, true, false, forInit);

    this.yieldPos = oldYieldPos;
    this.awaitPos = oldAwaitPos;
    this.awaitIdentPos = oldAwaitIdentPos;
    return this.finishNode(node, "ArrowFunctionExpression")
  };

  // Parse function body and check parameters.

  pp$5.parseFunctionBody = function(node, isArrowFunction, isMethod, forInit) {
    var isExpression = isArrowFunction && this.type !== types$1.braceL;
    var oldStrict = this.strict, useStrict = false;

    if (isExpression) {
      node.body = this.parseMaybeAssign(forInit);
      node.expression = true;
      this.checkParams(node, false);
    } else {
      var nonSimple = this.options.ecmaVersion >= 7 && !this.isSimpleParamList(node.params);
      if (!oldStrict || nonSimple) {
        useStrict = this.strictDirective(this.end);
        // If this is a strict mode function, verify that argument names
        // are not repeated, and it does not try to bind the words `eval`
        // or `arguments`.
        if (useStrict && nonSimple)
          { this.raiseRecoverable(node.start, "Illegal 'use strict' directive in function with non-simple parameter list"); }
      }
      // Start a new scope with regard to labels and the `inFunction`
      // flag (restore them to their old value afterwards).
      var oldLabels = this.labels;
      this.labels = [];
      if (useStrict) { this.strict = true; }

      // Add the params to varDeclaredNames to ensure that an error is thrown
      // if a let/const declaration in the function clashes with one of the params.
      this.checkParams(node, !oldStrict && !useStrict && !isArrowFunction && !isMethod && this.isSimpleParamList(node.params));
      // Ensure the function name isn't a forbidden identifier in strict mode, e.g. 'eval'
      if (this.strict && node.id) { this.checkLValSimple(node.id, BIND_OUTSIDE); }
      node.body = this.parseBlock(false, undefined, useStrict && !oldStrict);
      node.expression = false;
      this.adaptDirectivePrologue(node.body.body);
      this.labels = oldLabels;
    }
    this.exitScope();
  };

  pp$5.isSimpleParamList = function(params) {
    for (var i = 0, list = params; i < list.length; i += 1)
      {
      var param = list[i];

      if (param.type !== "Identifier") { return false
    } }
    return true
  };

  // Checks function params for various disallowed patterns such as using "eval"
  // or "arguments" and duplicate parameters.

  pp$5.checkParams = function(node, allowDuplicates) {
    var nameHash = Object.create(null);
    for (var i = 0, list = node.params; i < list.length; i += 1)
      {
      var param = list[i];

      this.checkLValInnerPattern(param, BIND_VAR, allowDuplicates ? null : nameHash);
    }
  };

  // Parses a comma-separated list of expressions, and returns them as
  // an array. `close` is the token type that ends the list, and
  // `allowEmpty` can be turned on to allow subsequent commas with
  // nothing in between them to be parsed as `null` (which is needed
  // for array literals).

  pp$5.parseExprList = function(close, allowTrailingComma, allowEmpty, refDestructuringErrors) {
    var elts = [], first = true;
    while (!this.eat(close)) {
      if (!first) {
        this.expect(types$1.comma);
        if (allowTrailingComma && this.afterTrailingComma(close)) { break }
      } else { first = false; }

      var elt = (void 0);
      if (allowEmpty && this.type === types$1.comma)
        { elt = null; }
      else if (this.type === types$1.ellipsis) {
        elt = this.parseSpread(refDestructuringErrors);
        if (refDestructuringErrors && this.type === types$1.comma && refDestructuringErrors.trailingComma < 0)
          { refDestructuringErrors.trailingComma = this.start; }
      } else {
        elt = this.parseMaybeAssign(false, refDestructuringErrors);
      }
      elts.push(elt);
    }
    return elts
  };

  pp$5.checkUnreserved = function(ref) {
    var start = ref.start;
    var end = ref.end;
    var name = ref.name;

    if (this.inGenerator && name === "yield")
      { this.raiseRecoverable(start, "Cannot use 'yield' as identifier inside a generator"); }
    if (this.inAsync && name === "await")
      { this.raiseRecoverable(start, "Cannot use 'await' as identifier inside an async function"); }
    if (!(this.currentThisScope().flags & SCOPE_VAR) && name === "arguments")
      { this.raiseRecoverable(start, "Cannot use 'arguments' in class field initializer"); }
    if (this.inClassStaticBlock && (name === "arguments" || name === "await"))
      { this.raise(start, ("Cannot use " + name + " in class static initialization block")); }
    if (this.keywords.test(name))
      { this.raise(start, ("Unexpected keyword '" + name + "'")); }
    if (this.options.ecmaVersion < 6 &&
      this.input.slice(start, end).indexOf("\\") !== -1) { return }
    var re = this.strict ? this.reservedWordsStrict : this.reservedWords;
    if (re.test(name)) {
      if (!this.inAsync && name === "await")
        { this.raiseRecoverable(start, "Cannot use keyword 'await' outside an async function"); }
      this.raiseRecoverable(start, ("The keyword '" + name + "' is reserved"));
    }
  };

  // Parse the next token as an identifier. If `liberal` is true (used
  // when parsing properties), it will also convert keywords into
  // identifiers.

  pp$5.parseIdent = function(liberal) {
    var node = this.parseIdentNode();
    this.next(!!liberal);
    this.finishNode(node, "Identifier");
    if (!liberal) {
      this.checkUnreserved(node);
      if (node.name === "await" && !this.awaitIdentPos)
        { this.awaitIdentPos = node.start; }
    }
    return node
  };

  pp$5.parseIdentNode = function() {
    var node = this.startNode();
    if (this.type === types$1.name) {
      node.name = this.value;
    } else if (this.type.keyword) {
      node.name = this.type.keyword;

      // To fix https://github.com/acornjs/acorn/issues/575
      // `class` and `function` keywords push new context into this.context.
      // But there is no chance to pop the context if the keyword is consumed as an identifier such as a property name.
      // If the previous token is a dot, this does not apply because the context-managing code already ignored the keyword
      if ((node.name === "class" || node.name === "function") &&
        (this.lastTokEnd !== this.lastTokStart + 1 || this.input.charCodeAt(this.lastTokStart) !== 46)) {
        this.context.pop();
      }
      this.type = types$1.name;
    } else {
      this.unexpected();
    }
    return node
  };

  pp$5.parsePrivateIdent = function() {
    var node = this.startNode();
    if (this.type === types$1.privateId) {
      node.name = this.value;
    } else {
      this.unexpected();
    }
    this.next();
    this.finishNode(node, "PrivateIdentifier");

    // For validating existence
    if (this.options.checkPrivateFields) {
      if (this.privateNameStack.length === 0) {
        this.raise(node.start, ("Private field '#" + (node.name) + "' must be declared in an enclosing class"));
      } else {
        this.privateNameStack[this.privateNameStack.length - 1].used.push(node);
      }
    }

    return node
  };

  // Parses yield expression inside generator.

  pp$5.parseYield = function(forInit) {
    if (!this.yieldPos) { this.yieldPos = this.start; }

    var node = this.startNode();
    this.next();
    if (this.type === types$1.semi || this.canInsertSemicolon() || (this.type !== types$1.star && !this.type.startsExpr)) {
      node.delegate = false;
      node.argument = null;
    } else {
      node.delegate = this.eat(types$1.star);
      node.argument = this.parseMaybeAssign(forInit);
    }
    return this.finishNode(node, "YieldExpression")
  };

  pp$5.parseAwait = function(forInit) {
    if (!this.awaitPos) { this.awaitPos = this.start; }

    var node = this.startNode();
    this.next();
    node.argument = this.parseMaybeUnary(null, true, false, forInit);
    return this.finishNode(node, "AwaitExpression")
  };

  var pp$4 = Parser.prototype;

  // This function is used to raise exceptions on parse errors. It
  // takes an offset integer (into the current `input`) to indicate
  // the location of the error, attaches the position to the end
  // of the error message, and then raises a `SyntaxError` with that
  // message.

  pp$4.raise = function(pos, message) {
    var loc = getLineInfo(this.input, pos);
    message += " (" + loc.line + ":" + loc.column + ")";
    if (this.sourceFile) {
      message += " in " + this.sourceFile;
    }
    var err = new SyntaxError(message);
    err.pos = pos; err.loc = loc; err.raisedAt = this.pos;
    throw err
  };

  pp$4.raiseRecoverable = pp$4.raise;

  pp$4.curPosition = function() {
    if (this.options.locations) {
      return new Position(this.curLine, this.pos - this.lineStart)
    }
  };

  var pp$3 = Parser.prototype;

  var Scope = function Scope(flags) {
    this.flags = flags;
    // A list of var-declared names in the current lexical scope
    this.var = [];
    // A list of lexically-declared names in the current lexical scope
    this.lexical = [];
    // A list of lexically-declared FunctionDeclaration names in the current lexical scope
    this.functions = [];
  };

  // The functions in this module keep track of declared variables in the current scope in order to detect duplicate variable names.

  pp$3.enterScope = function(flags) {
    this.scopeStack.push(new Scope(flags));
  };

  pp$3.exitScope = function() {
    this.scopeStack.pop();
  };

  // The spec says:
  // > At the top level of a function, or script, function declarations are
  // > treated like var declarations rather than like lexical declarations.
  pp$3.treatFunctionsAsVarInScope = function(scope) {
    return (scope.flags & SCOPE_FUNCTION) || !this.inModule && (scope.flags & SCOPE_TOP)
  };

  pp$3.declareName = function(name, bindingType, pos) {
    var redeclared = false;
    if (bindingType === BIND_LEXICAL) {
      var scope = this.currentScope();
      redeclared = scope.lexical.indexOf(name) > -1 || scope.functions.indexOf(name) > -1 || scope.var.indexOf(name) > -1;
      scope.lexical.push(name);
      if (this.inModule && (scope.flags & SCOPE_TOP))
        { delete this.undefinedExports[name]; }
    } else if (bindingType === BIND_SIMPLE_CATCH) {
      var scope$1 = this.currentScope();
      scope$1.lexical.push(name);
    } else if (bindingType === BIND_FUNCTION) {
      var scope$2 = this.currentScope();
      if (this.treatFunctionsAsVar)
        { redeclared = scope$2.lexical.indexOf(name) > -1; }
      else
        { redeclared = scope$2.lexical.indexOf(name) > -1 || scope$2.var.indexOf(name) > -1; }
      scope$2.functions.push(name);
    } else {
      for (var i = this.scopeStack.length - 1; i >= 0; --i) {
        var scope$3 = this.scopeStack[i];
        if (scope$3.lexical.indexOf(name) > -1 && !((scope$3.flags & SCOPE_SIMPLE_CATCH) && scope$3.lexical[0] === name) ||
            !this.treatFunctionsAsVarInScope(scope$3) && scope$3.functions.indexOf(name) > -1) {
          redeclared = true;
          break
        }
        scope$3.var.push(name);
        if (this.inModule && (scope$3.flags & SCOPE_TOP))
          { delete this.undefinedExports[name]; }
        if (scope$3.flags & SCOPE_VAR) { break }
      }
    }
    if (redeclared) { this.raiseRecoverable(pos, ("Identifier '" + name + "' has already been declared")); }
  };

  pp$3.checkLocalExport = function(id) {
    // scope.functions must be empty as Module code is always strict.
    if (this.scopeStack[0].lexical.indexOf(id.name) === -1 &&
        this.scopeStack[0].var.indexOf(id.name) === -1) {
      this.undefinedExports[id.name] = id;
    }
  };

  pp$3.currentScope = function() {
    return this.scopeStack[this.scopeStack.length - 1]
  };

  pp$3.currentVarScope = function() {
    for (var i = this.scopeStack.length - 1;; i--) {
      var scope = this.scopeStack[i];
      if (scope.flags & (SCOPE_VAR | SCOPE_CLASS_FIELD_INIT | SCOPE_CLASS_STATIC_BLOCK)) { return scope }
    }
  };

  // Could be useful for `this`, `new.target`, `super()`, `super.property`, and `super[property]`.
  pp$3.currentThisScope = function() {
    for (var i = this.scopeStack.length - 1;; i--) {
      var scope = this.scopeStack[i];
      if (scope.flags & (SCOPE_VAR | SCOPE_CLASS_FIELD_INIT | SCOPE_CLASS_STATIC_BLOCK) &&
          !(scope.flags & SCOPE_ARROW)) { return scope }
    }
  };

  var Node = function Node(parser, pos, loc) {
    this.type = "";
    this.start = pos;
    this.end = 0;
    if (parser.options.locations)
      { this.loc = new SourceLocation(parser, loc); }
    if (parser.options.directSourceFile)
      { this.sourceFile = parser.options.directSourceFile; }
    if (parser.options.ranges)
      { this.range = [pos, 0]; }
  };

  // Start an AST node, attaching a start offset.

  var pp$2 = Parser.prototype;

  pp$2.startNode = function() {
    return new Node(this, this.start, this.startLoc)
  };

  pp$2.startNodeAt = function(pos, loc) {
    return new Node(this, pos, loc)
  };

  // Finish an AST node, adding `type` and `end` properties.

  function finishNodeAt(node, type, pos, loc) {
    node.type = type;
    node.end = pos;
    if (this.options.locations)
      { node.loc.end = loc; }
    if (this.options.ranges)
      { node.range[1] = pos; }
    return node
  }

  pp$2.finishNode = function(node, type) {
    return finishNodeAt.call(this, node, type, this.lastTokEnd, this.lastTokEndLoc)
  };

  // Finish node at given position

  pp$2.finishNodeAt = function(node, type, pos, loc) {
    return finishNodeAt.call(this, node, type, pos, loc)
  };

  pp$2.copyNode = function(node) {
    var newNode = new Node(this, node.start, this.startLoc);
    for (var prop in node) { newNode[prop] = node[prop]; }
    return newNode
  };

  // This file was generated by "bin/generate-unicode-script-values.js". Do not modify manually!
  var scriptValuesAddedInUnicode = "Gara Garay Gukh Gurung_Khema Hrkt Katakana_Or_Hiragana Kawi Kirat_Rai Krai Nag_Mundari Nagm Ol_Onal Onao Sunu Sunuwar Todhri Todr Tulu_Tigalari Tutg Unknown Zzzz";

  // This file contains Unicode properties extracted from the ECMAScript specification.
  // The lists are extracted like so:
  // $$('#table-binary-unicode-properties > figure > table > tbody > tr > td:nth-child(1) code').map(el => el.innerText)

  // #table-binary-unicode-properties
  var ecma9BinaryProperties = "ASCII ASCII_Hex_Digit AHex Alphabetic Alpha Any Assigned Bidi_Control Bidi_C Bidi_Mirrored Bidi_M Case_Ignorable CI Cased Changes_When_Casefolded CWCF Changes_When_Casemapped CWCM Changes_When_Lowercased CWL Changes_When_NFKC_Casefolded CWKCF Changes_When_Titlecased CWT Changes_When_Uppercased CWU Dash Default_Ignorable_Code_Point DI Deprecated Dep Diacritic Dia Emoji Emoji_Component Emoji_Modifier Emoji_Modifier_Base Emoji_Presentation Extender Ext Grapheme_Base Gr_Base Grapheme_Extend Gr_Ext Hex_Digit Hex IDS_Binary_Operator IDSB IDS_Trinary_Operator IDST ID_Continue IDC ID_Start IDS Ideographic Ideo Join_Control Join_C Logical_Order_Exception LOE Lowercase Lower Math Noncharacter_Code_Point NChar Pattern_Syntax Pat_Syn Pattern_White_Space Pat_WS Quotation_Mark QMark Radical Regional_Indicator RI Sentence_Terminal STerm Soft_Dotted SD Terminal_Punctuation Term Unified_Ideograph UIdeo Uppercase Upper Variation_Selector VS White_Space space XID_Continue XIDC XID_Start XIDS";
  var ecma10BinaryProperties = ecma9BinaryProperties + " Extended_Pictographic";
  var ecma11BinaryProperties = ecma10BinaryProperties;
  var ecma12BinaryProperties = ecma11BinaryProperties + " EBase EComp EMod EPres ExtPict";
  var ecma13BinaryProperties = ecma12BinaryProperties;
  var ecma14BinaryProperties = ecma13BinaryProperties;

  var unicodeBinaryProperties = {
    9: ecma9BinaryProperties,
    10: ecma10BinaryProperties,
    11: ecma11BinaryProperties,
    12: ecma12BinaryProperties,
    13: ecma13BinaryProperties,
    14: ecma14BinaryProperties
  };

  // #table-binary-unicode-properties-of-strings
  var ecma14BinaryPropertiesOfStrings = "Basic_Emoji Emoji_Keycap_Sequence RGI_Emoji_Modifier_Sequence RGI_Emoji_Flag_Sequence RGI_Emoji_Tag_Sequence RGI_Emoji_ZWJ_Sequence RGI_Emoji";

  var unicodeBinaryPropertiesOfStrings = {
    9: "",
    10: "",
    11: "",
    12: "",
    13: "",
    14: ecma14BinaryPropertiesOfStrings
  };

  // #table-unicode-general-category-values
  var unicodeGeneralCategoryValues = "Cased_Letter LC Close_Punctuation Pe Connector_Punctuation Pc Control Cc cntrl Currency_Symbol Sc Dash_Punctuation Pd Decimal_Number Nd digit Enclosing_Mark Me Final_Punctuation Pf Format Cf Initial_Punctuation Pi Letter L Letter_Number Nl Line_Separator Zl Lowercase_Letter Ll Mark M Combining_Mark Math_Symbol Sm Modifier_Letter Lm Modifier_Symbol Sk Nonspacing_Mark Mn Number N Open_Punctuation Ps Other C Other_Letter Lo Other_Number No Other_Punctuation Po Other_Symbol So Paragraph_Separator Zp Private_Use Co Punctuation P punct Separator Z Space_Separator Zs Spacing_Mark Mc Surrogate Cs Symbol S Titlecase_Letter Lt Unassigned Cn Uppercase_Letter Lu";

  // #table-unicode-script-values
  var ecma9ScriptValues = "Adlam Adlm Ahom Anatolian_Hieroglyphs Hluw Arabic Arab Armenian Armn Avestan Avst Balinese Bali Bamum Bamu Bassa_Vah Bass Batak Batk Bengali Beng Bhaiksuki Bhks Bopomofo Bopo Brahmi Brah Braille Brai Buginese Bugi Buhid Buhd Canadian_Aboriginal Cans Carian Cari Caucasian_Albanian Aghb Chakma Cakm Cham Cham Cherokee Cher Common Zyyy Coptic Copt Qaac Cuneiform Xsux Cypriot Cprt Cyrillic Cyrl Deseret Dsrt Devanagari Deva Duployan Dupl Egyptian_Hieroglyphs Egyp Elbasan Elba Ethiopic Ethi Georgian Geor Glagolitic Glag Gothic Goth Grantha Gran Greek Grek Gujarati Gujr Gurmukhi Guru Han Hani Hangul Hang Hanunoo Hano Hatran Hatr Hebrew Hebr Hiragana Hira Imperial_Aramaic Armi Inherited Zinh Qaai Inscriptional_Pahlavi Phli Inscriptional_Parthian Prti Javanese Java Kaithi Kthi Kannada Knda Katakana Kana Kayah_Li Kali Kharoshthi Khar Khmer Khmr Khojki Khoj Khudawadi Sind Lao Laoo Latin Latn Lepcha Lepc Limbu Limb Linear_A Lina Linear_B Linb Lisu Lisu Lycian Lyci Lydian Lydi Mahajani Mahj Malayalam Mlym Mandaic Mand Manichaean Mani Marchen Marc Masaram_Gondi Gonm Meetei_Mayek Mtei Mende_Kikakui Mend Meroitic_Cursive Merc Meroitic_Hieroglyphs Mero Miao Plrd Modi Mongolian Mong Mro Mroo Multani Mult Myanmar Mymr Nabataean Nbat New_Tai_Lue Talu Newa Newa Nko Nkoo Nushu Nshu Ogham Ogam Ol_Chiki Olck Old_Hungarian Hung Old_Italic Ital Old_North_Arabian Narb Old_Permic Perm Old_Persian Xpeo Old_South_Arabian Sarb Old_Turkic Orkh Oriya Orya Osage Osge Osmanya Osma Pahawh_Hmong Hmng Palmyrene Palm Pau_Cin_Hau Pauc Phags_Pa Phag Phoenician Phnx Psalter_Pahlavi Phlp Rejang Rjng Runic Runr Samaritan Samr Saurashtra Saur Sharada Shrd Shavian Shaw Siddham Sidd SignWriting Sgnw Sinhala Sinh Sora_Sompeng Sora Soyombo Soyo Sundanese Sund Syloti_Nagri Sylo Syriac Syrc Tagalog Tglg Tagbanwa Tagb Tai_Le Tale Tai_Tham Lana Tai_Viet Tavt Takri Takr Tamil Taml Tangut Tang Telugu Telu Thaana Thaa Thai Thai Tibetan Tibt Tifinagh Tfng Tirhuta Tirh Ugaritic Ugar Vai Vaii Warang_Citi Wara Yi Yiii Zanabazar_Square Zanb";
  var ecma10ScriptValues = ecma9ScriptValues + " Dogra Dogr Gunjala_Gondi Gong Hanifi_Rohingya Rohg Makasar Maka Medefaidrin Medf Old_Sogdian Sogo Sogdian Sogd";
  var ecma11ScriptValues = ecma10ScriptValues + " Elymaic Elym Nandinagari Nand Nyiakeng_Puachue_Hmong Hmnp Wancho Wcho";
  var ecma12ScriptValues = ecma11ScriptValues + " Chorasmian Chrs Diak Dives_Akuru Khitan_Small_Script Kits Yezi Yezidi";
  var ecma13ScriptValues = ecma12ScriptValues + " Cypro_Minoan Cpmn Old_Uyghur Ougr Tangsa Tnsa Toto Vithkuqi Vith";
  var ecma14ScriptValues = ecma13ScriptValues + " " + scriptValuesAddedInUnicode;

  var unicodeScriptValues = {
    9: ecma9ScriptValues,
    10: ecma10ScriptValues,
    11: ecma11ScriptValues,
    12: ecma12ScriptValues,
    13: ecma13ScriptValues,
    14: ecma14ScriptValues
  };

  var data = {};
  function buildUnicodeData(ecmaVersion) {
    var d = data[ecmaVersion] = {
      binary: wordsRegexp(unicodeBinaryProperties[ecmaVersion] + " " + unicodeGeneralCategoryValues),
      binaryOfStrings: wordsRegexp(unicodeBinaryPropertiesOfStrings[ecmaVersion]),
      nonBinary: {
        General_Category: wordsRegexp(unicodeGeneralCategoryValues),
        Script: wordsRegexp(unicodeScriptValues[ecmaVersion])
      }
    };
    d.nonBinary.Script_Extensions = d.nonBinary.Script;

    d.nonBinary.gc = d.nonBinary.General_Category;
    d.nonBinary.sc = d.nonBinary.Script;
    d.nonBinary.scx = d.nonBinary.Script_Extensions;
  }

  for (var i = 0, list = [9, 10, 11, 12, 13, 14]; i < list.length; i += 1) {
    var ecmaVersion = list[i];

    buildUnicodeData(ecmaVersion);
  }

  var pp$1 = Parser.prototype;

  // Track disjunction structure to determine whether a duplicate
  // capture group name is allowed because it is in a separate branch.
  var BranchID = function BranchID(parent, base) {
    // Parent disjunction branch
    this.parent = parent;
    // Identifies this set of sibling branches
    this.base = base || this;
  };

  BranchID.prototype.separatedFrom = function separatedFrom (alt) {
    // A branch is separate from another branch if they or any of
    // their parents are siblings in a given disjunction
    for (var self = this; self; self = self.parent) {
      for (var other = alt; other; other = other.parent) {
        if (self.base === other.base && self !== other) { return true }
      }
    }
    return false
  };

  BranchID.prototype.sibling = function sibling () {
    return new BranchID(this.parent, this.base)
  };

  var RegExpValidationState = function RegExpValidationState(parser) {
    this.parser = parser;
    this.validFlags = "gim" + (parser.options.ecmaVersion >= 6 ? "uy" : "") + (parser.options.ecmaVersion >= 9 ? "s" : "") + (parser.options.ecmaVersion >= 13 ? "d" : "") + (parser.options.ecmaVersion >= 15 ? "v" : "");
    this.unicodeProperties = data[parser.options.ecmaVersion >= 14 ? 14 : parser.options.ecmaVersion];
    this.source = "";
    this.flags = "";
    this.start = 0;
    this.switchU = false;
    this.switchV = false;
    this.switchN = false;
    this.pos = 0;
    this.lastIntValue = 0;
    this.lastStringValue = "";
    this.lastAssertionIsQuantifiable = false;
    this.numCapturingParens = 0;
    this.maxBackReference = 0;
    this.groupNames = Object.create(null);
    this.backReferenceNames = [];
    this.branchID = null;
  };

  RegExpValidationState.prototype.reset = function reset (start, pattern, flags) {
    var unicodeSets = flags.indexOf("v") !== -1;
    var unicode = flags.indexOf("u") !== -1;
    this.start = start | 0;
    this.source = pattern + "";
    this.flags = flags;
    if (unicodeSets && this.parser.options.ecmaVersion >= 15) {
      this.switchU = true;
      this.switchV = true;
      this.switchN = true;
    } else {
      this.switchU = unicode && this.parser.options.ecmaVersion >= 6;
      this.switchV = false;
      this.switchN = unicode && this.parser.options.ecmaVersion >= 9;
    }
  };

  RegExpValidationState.prototype.raise = function raise (message) {
    this.parser.raiseRecoverable(this.start, ("Invalid regular expression: /" + (this.source) + "/: " + message));
  };

  // If u flag is given, this returns the code point at the index (it combines a surrogate pair).
  // Otherwise, this returns the code unit of the index (can be a part of a surrogate pair).
  RegExpValidationState.prototype.at = function at (i, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var s = this.source;
    var l = s.length;
    if (i >= l) {
      return -1
    }
    var c = s.charCodeAt(i);
    if (!(forceU || this.switchU) || c <= 0xD7FF || c >= 0xE000 || i + 1 >= l) {
      return c
    }
    var next = s.charCodeAt(i + 1);
    return next >= 0xDC00 && next <= 0xDFFF ? (c << 10) + next - 0x35FDC00 : c
  };

  RegExpValidationState.prototype.nextIndex = function nextIndex (i, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var s = this.source;
    var l = s.length;
    if (i >= l) {
      return l
    }
    var c = s.charCodeAt(i), next;
    if (!(forceU || this.switchU) || c <= 0xD7FF || c >= 0xE000 || i + 1 >= l ||
        (next = s.charCodeAt(i + 1)) < 0xDC00 || next > 0xDFFF) {
      return i + 1
    }
    return i + 2
  };

  RegExpValidationState.prototype.current = function current (forceU) {
      if ( forceU === void 0 ) forceU = false;

    return this.at(this.pos, forceU)
  };

  RegExpValidationState.prototype.lookahead = function lookahead (forceU) {
      if ( forceU === void 0 ) forceU = false;

    return this.at(this.nextIndex(this.pos, forceU), forceU)
  };

  RegExpValidationState.prototype.advance = function advance (forceU) {
      if ( forceU === void 0 ) forceU = false;

    this.pos = this.nextIndex(this.pos, forceU);
  };

  RegExpValidationState.prototype.eat = function eat (ch, forceU) {
      if ( forceU === void 0 ) forceU = false;

    if (this.current(forceU) === ch) {
      this.advance(forceU);
      return true
    }
    return false
  };

  RegExpValidationState.prototype.eatChars = function eatChars (chs, forceU) {
      if ( forceU === void 0 ) forceU = false;

    var pos = this.pos;
    for (var i = 0, list = chs; i < list.length; i += 1) {
      var ch = list[i];

        var current = this.at(pos, forceU);
      if (current === -1 || current !== ch) {
        return false
      }
      pos = this.nextIndex(pos, forceU);
    }
    this.pos = pos;
    return true
  };

  /**
   * Validate the flags part of a given RegExpLiteral.
   *
   * @param {RegExpValidationState} state The state to validate RegExp.
   * @returns {void}
   */
  pp$1.validateRegExpFlags = function(state) {
    var validFlags = state.validFlags;
    var flags = state.flags;

    var u = false;
    var v = false;

    for (var i = 0; i < flags.length; i++) {
      var flag = flags.charAt(i);
      if (validFlags.indexOf(flag) === -1) {
        this.raise(state.start, "Invalid regular expression flag");
      }
      if (flags.indexOf(flag, i + 1) > -1) {
        this.raise(state.start, "Duplicate regular expression flag");
      }
      if (flag === "u") { u = true; }
      if (flag === "v") { v = true; }
    }
    if (this.options.ecmaVersion >= 15 && u && v) {
      this.raise(state.start, "Invalid regular expression flag");
    }
  };

  function hasProp(obj) {
    for (var _ in obj) { return true }
    return false
  }

  /**
   * Validate the pattern part of a given RegExpLiteral.
   *
   * @param {RegExpValidationState} state The state to validate RegExp.
   * @returns {void}
   */
  pp$1.validateRegExpPattern = function(state) {
    this.regexp_pattern(state);

    // The goal symbol for the parse is |Pattern[~U, ~N]|. If the result of
    // parsing contains a |GroupName|, reparse with the goal symbol
    // |Pattern[~U, +N]| and use this result instead. Throw a *SyntaxError*
    // exception if _P_ did not conform to the grammar, if any elements of _P_
    // were not matched by the parse, or if any Early Error conditions exist.
    if (!state.switchN && this.options.ecmaVersion >= 9 && hasProp(state.groupNames)) {
      state.switchN = true;
      this.regexp_pattern(state);
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Pattern
  pp$1.regexp_pattern = function(state) {
    state.pos = 0;
    state.lastIntValue = 0;
    state.lastStringValue = "";
    state.lastAssertionIsQuantifiable = false;
    state.numCapturingParens = 0;
    state.maxBackReference = 0;
    state.groupNames = Object.create(null);
    state.backReferenceNames.length = 0;
    state.branchID = null;

    this.regexp_disjunction(state);

    if (state.pos !== state.source.length) {
      // Make the same messages as V8.
      if (state.eat(0x29 /* ) */)) {
        state.raise("Unmatched ')'");
      }
      if (state.eat(0x5D /* ] */) || state.eat(0x7D /* } */)) {
        state.raise("Lone quantifier brackets");
      }
    }
    if (state.maxBackReference > state.numCapturingParens) {
      state.raise("Invalid escape");
    }
    for (var i = 0, list = state.backReferenceNames; i < list.length; i += 1) {
      var name = list[i];

      if (!state.groupNames[name]) {
        state.raise("Invalid named capture referenced");
      }
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Disjunction
  pp$1.regexp_disjunction = function(state) {
    var trackDisjunction = this.options.ecmaVersion >= 16;
    if (trackDisjunction) { state.branchID = new BranchID(state.branchID, null); }
    this.regexp_alternative(state);
    while (state.eat(0x7C /* | */)) {
      if (trackDisjunction) { state.branchID = state.branchID.sibling(); }
      this.regexp_alternative(state);
    }
    if (trackDisjunction) { state.branchID = state.branchID.parent; }

    // Make the same message as V8.
    if (this.regexp_eatQuantifier(state, true)) {
      state.raise("Nothing to repeat");
    }
    if (state.eat(0x7B /* { */)) {
      state.raise("Lone quantifier brackets");
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Alternative
  pp$1.regexp_alternative = function(state) {
    while (state.pos < state.source.length && this.regexp_eatTerm(state)) {}
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-Term
  pp$1.regexp_eatTerm = function(state) {
    if (this.regexp_eatAssertion(state)) {
      // Handle `QuantifiableAssertion Quantifier` alternative.
      // `state.lastAssertionIsQuantifiable` is true if the last eaten Assertion
      // is a QuantifiableAssertion.
      if (state.lastAssertionIsQuantifiable && this.regexp_eatQuantifier(state)) {
        // Make the same message as V8.
        if (state.switchU) {
          state.raise("Invalid quantifier");
        }
      }
      return true
    }

    if (state.switchU ? this.regexp_eatAtom(state) : this.regexp_eatExtendedAtom(state)) {
      this.regexp_eatQuantifier(state);
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-Assertion
  pp$1.regexp_eatAssertion = function(state) {
    var start = state.pos;
    state.lastAssertionIsQuantifiable = false;

    // ^, $
    if (state.eat(0x5E /* ^ */) || state.eat(0x24 /* $ */)) {
      return true
    }

    // \b \B
    if (state.eat(0x5C /* \ */)) {
      if (state.eat(0x42 /* B */) || state.eat(0x62 /* b */)) {
        return true
      }
      state.pos = start;
    }

    // Lookahead / Lookbehind
    if (state.eat(0x28 /* ( */) && state.eat(0x3F /* ? */)) {
      var lookbehind = false;
      if (this.options.ecmaVersion >= 9) {
        lookbehind = state.eat(0x3C /* < */);
      }
      if (state.eat(0x3D /* = */) || state.eat(0x21 /* ! */)) {
        this.regexp_disjunction(state);
        if (!state.eat(0x29 /* ) */)) {
          state.raise("Unterminated group");
        }
        state.lastAssertionIsQuantifiable = !lookbehind;
        return true
      }
    }

    state.pos = start;
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Quantifier
  pp$1.regexp_eatQuantifier = function(state, noError) {
    if ( noError === void 0 ) noError = false;

    if (this.regexp_eatQuantifierPrefix(state, noError)) {
      state.eat(0x3F /* ? */);
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-QuantifierPrefix
  pp$1.regexp_eatQuantifierPrefix = function(state, noError) {
    return (
      state.eat(0x2A /* * */) ||
      state.eat(0x2B /* + */) ||
      state.eat(0x3F /* ? */) ||
      this.regexp_eatBracedQuantifier(state, noError)
    )
  };
  pp$1.regexp_eatBracedQuantifier = function(state, noError) {
    var start = state.pos;
    if (state.eat(0x7B /* { */)) {
      var min = 0, max = -1;
      if (this.regexp_eatDecimalDigits(state)) {
        min = state.lastIntValue;
        if (state.eat(0x2C /* , */) && this.regexp_eatDecimalDigits(state)) {
          max = state.lastIntValue;
        }
        if (state.eat(0x7D /* } */)) {
          // SyntaxError in https://www.ecma-international.org/ecma-262/8.0/#sec-term
          if (max !== -1 && max < min && !noError) {
            state.raise("numbers out of order in {} quantifier");
          }
          return true
        }
      }
      if (state.switchU && !noError) {
        state.raise("Incomplete quantifier");
      }
      state.pos = start;
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Atom
  pp$1.regexp_eatAtom = function(state) {
    return (
      this.regexp_eatPatternCharacters(state) ||
      state.eat(0x2E /* . */) ||
      this.regexp_eatReverseSolidusAtomEscape(state) ||
      this.regexp_eatCharacterClass(state) ||
      this.regexp_eatUncapturingGroup(state) ||
      this.regexp_eatCapturingGroup(state)
    )
  };
  pp$1.regexp_eatReverseSolidusAtomEscape = function(state) {
    var start = state.pos;
    if (state.eat(0x5C /* \ */)) {
      if (this.regexp_eatAtomEscape(state)) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatUncapturingGroup = function(state) {
    var start = state.pos;
    if (state.eat(0x28 /* ( */)) {
      if (state.eat(0x3F /* ? */)) {
        if (this.options.ecmaVersion >= 16) {
          var addModifiers = this.regexp_eatModifiers(state);
          var hasHyphen = state.eat(0x2D /* - */);
          if (addModifiers || hasHyphen) {
            for (var i = 0; i < addModifiers.length; i++) {
              var modifier = addModifiers.charAt(i);
              if (addModifiers.indexOf(modifier, i + 1) > -1) {
                state.raise("Duplicate regular expression modifiers");
              }
            }
            if (hasHyphen) {
              var removeModifiers = this.regexp_eatModifiers(state);
              if (!addModifiers && !removeModifiers && state.current() === 0x3A /* : */) {
                state.raise("Invalid regular expression modifiers");
              }
              for (var i$1 = 0; i$1 < removeModifiers.length; i$1++) {
                var modifier$1 = removeModifiers.charAt(i$1);
                if (
                  removeModifiers.indexOf(modifier$1, i$1 + 1) > -1 ||
                  addModifiers.indexOf(modifier$1) > -1
                ) {
                  state.raise("Duplicate regular expression modifiers");
                }
              }
            }
          }
        }
        if (state.eat(0x3A /* : */)) {
          this.regexp_disjunction(state);
          if (state.eat(0x29 /* ) */)) {
            return true
          }
          state.raise("Unterminated group");
        }
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatCapturingGroup = function(state) {
    if (state.eat(0x28 /* ( */)) {
      if (this.options.ecmaVersion >= 9) {
        this.regexp_groupSpecifier(state);
      } else if (state.current() === 0x3F /* ? */) {
        state.raise("Invalid group");
      }
      this.regexp_disjunction(state);
      if (state.eat(0x29 /* ) */)) {
        state.numCapturingParens += 1;
        return true
      }
      state.raise("Unterminated group");
    }
    return false
  };
  // RegularExpressionModifiers ::
  //   [empty]
  //   RegularExpressionModifiers RegularExpressionModifier
  pp$1.regexp_eatModifiers = function(state) {
    var modifiers = "";
    var ch = 0;
    while ((ch = state.current()) !== -1 && isRegularExpressionModifier(ch)) {
      modifiers += codePointToString(ch);
      state.advance();
    }
    return modifiers
  };
  // RegularExpressionModifier :: one of
  //   `i` `m` `s`
  function isRegularExpressionModifier(ch) {
    return ch === 0x69 /* i */ || ch === 0x6d /* m */ || ch === 0x73 /* s */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ExtendedAtom
  pp$1.regexp_eatExtendedAtom = function(state) {
    return (
      state.eat(0x2E /* . */) ||
      this.regexp_eatReverseSolidusAtomEscape(state) ||
      this.regexp_eatCharacterClass(state) ||
      this.regexp_eatUncapturingGroup(state) ||
      this.regexp_eatCapturingGroup(state) ||
      this.regexp_eatInvalidBracedQuantifier(state) ||
      this.regexp_eatExtendedPatternCharacter(state)
    )
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-InvalidBracedQuantifier
  pp$1.regexp_eatInvalidBracedQuantifier = function(state) {
    if (this.regexp_eatBracedQuantifier(state, true)) {
      state.raise("Nothing to repeat");
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-SyntaxCharacter
  pp$1.regexp_eatSyntaxCharacter = function(state) {
    var ch = state.current();
    if (isSyntaxCharacter(ch)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }
    return false
  };
  function isSyntaxCharacter(ch) {
    return (
      ch === 0x24 /* $ */ ||
      ch >= 0x28 /* ( */ && ch <= 0x2B /* + */ ||
      ch === 0x2E /* . */ ||
      ch === 0x3F /* ? */ ||
      ch >= 0x5B /* [ */ && ch <= 0x5E /* ^ */ ||
      ch >= 0x7B /* { */ && ch <= 0x7D /* } */
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-PatternCharacter
  // But eat eager.
  pp$1.regexp_eatPatternCharacters = function(state) {
    var start = state.pos;
    var ch = 0;
    while ((ch = state.current()) !== -1 && !isSyntaxCharacter(ch)) {
      state.advance();
    }
    return state.pos !== start
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ExtendedPatternCharacter
  pp$1.regexp_eatExtendedPatternCharacter = function(state) {
    var ch = state.current();
    if (
      ch !== -1 &&
      ch !== 0x24 /* $ */ &&
      !(ch >= 0x28 /* ( */ && ch <= 0x2B /* + */) &&
      ch !== 0x2E /* . */ &&
      ch !== 0x3F /* ? */ &&
      ch !== 0x5B /* [ */ &&
      ch !== 0x5E /* ^ */ &&
      ch !== 0x7C /* | */
    ) {
      state.advance();
      return true
    }
    return false
  };

  // GroupSpecifier ::
  //   [empty]
  //   `?` GroupName
  pp$1.regexp_groupSpecifier = function(state) {
    if (state.eat(0x3F /* ? */)) {
      if (!this.regexp_eatGroupName(state)) { state.raise("Invalid group"); }
      var trackDisjunction = this.options.ecmaVersion >= 16;
      var known = state.groupNames[state.lastStringValue];
      if (known) {
        if (trackDisjunction) {
          for (var i = 0, list = known; i < list.length; i += 1) {
            var altID = list[i];

            if (!altID.separatedFrom(state.branchID))
              { state.raise("Duplicate capture group name"); }
          }
        } else {
          state.raise("Duplicate capture group name");
        }
      }
      if (trackDisjunction) {
        (known || (state.groupNames[state.lastStringValue] = [])).push(state.branchID);
      } else {
        state.groupNames[state.lastStringValue] = true;
      }
    }
  };

  // GroupName ::
  //   `<` RegExpIdentifierName `>`
  // Note: this updates `state.lastStringValue` property with the eaten name.
  pp$1.regexp_eatGroupName = function(state) {
    state.lastStringValue = "";
    if (state.eat(0x3C /* < */)) {
      if (this.regexp_eatRegExpIdentifierName(state) && state.eat(0x3E /* > */)) {
        return true
      }
      state.raise("Invalid capture group name");
    }
    return false
  };

  // RegExpIdentifierName ::
  //   RegExpIdentifierStart
  //   RegExpIdentifierName RegExpIdentifierPart
  // Note: this updates `state.lastStringValue` property with the eaten name.
  pp$1.regexp_eatRegExpIdentifierName = function(state) {
    state.lastStringValue = "";
    if (this.regexp_eatRegExpIdentifierStart(state)) {
      state.lastStringValue += codePointToString(state.lastIntValue);
      while (this.regexp_eatRegExpIdentifierPart(state)) {
        state.lastStringValue += codePointToString(state.lastIntValue);
      }
      return true
    }
    return false
  };

  // RegExpIdentifierStart ::
  //   UnicodeIDStart
  //   `$`
  //   `_`
  //   `\` RegExpUnicodeEscapeSequence[+U]
  pp$1.regexp_eatRegExpIdentifierStart = function(state) {
    var start = state.pos;
    var forceU = this.options.ecmaVersion >= 11;
    var ch = state.current(forceU);
    state.advance(forceU);

    if (ch === 0x5C /* \ */ && this.regexp_eatRegExpUnicodeEscapeSequence(state, forceU)) {
      ch = state.lastIntValue;
    }
    if (isRegExpIdentifierStart(ch)) {
      state.lastIntValue = ch;
      return true
    }

    state.pos = start;
    return false
  };
  function isRegExpIdentifierStart(ch) {
    return isIdentifierStart(ch, true) || ch === 0x24 /* $ */ || ch === 0x5F /* _ */
  }

  // RegExpIdentifierPart ::
  //   UnicodeIDContinue
  //   `$`
  //   `_`
  //   `\` RegExpUnicodeEscapeSequence[+U]
  //   <ZWNJ>
  //   <ZWJ>
  pp$1.regexp_eatRegExpIdentifierPart = function(state) {
    var start = state.pos;
    var forceU = this.options.ecmaVersion >= 11;
    var ch = state.current(forceU);
    state.advance(forceU);

    if (ch === 0x5C /* \ */ && this.regexp_eatRegExpUnicodeEscapeSequence(state, forceU)) {
      ch = state.lastIntValue;
    }
    if (isRegExpIdentifierPart(ch)) {
      state.lastIntValue = ch;
      return true
    }

    state.pos = start;
    return false
  };
  function isRegExpIdentifierPart(ch) {
    return isIdentifierChar(ch, true) || ch === 0x24 /* $ */ || ch === 0x5F /* _ */ || ch === 0x200C /* <ZWNJ> */ || ch === 0x200D /* <ZWJ> */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-AtomEscape
  pp$1.regexp_eatAtomEscape = function(state) {
    if (
      this.regexp_eatBackReference(state) ||
      this.regexp_eatCharacterClassEscape(state) ||
      this.regexp_eatCharacterEscape(state) ||
      (state.switchN && this.regexp_eatKGroupName(state))
    ) {
      return true
    }
    if (state.switchU) {
      // Make the same message as V8.
      if (state.current() === 0x63 /* c */) {
        state.raise("Invalid unicode escape");
      }
      state.raise("Invalid escape");
    }
    return false
  };
  pp$1.regexp_eatBackReference = function(state) {
    var start = state.pos;
    if (this.regexp_eatDecimalEscape(state)) {
      var n = state.lastIntValue;
      if (state.switchU) {
        // For SyntaxError in https://www.ecma-international.org/ecma-262/8.0/#sec-atomescape
        if (n > state.maxBackReference) {
          state.maxBackReference = n;
        }
        return true
      }
      if (n <= state.numCapturingParens) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatKGroupName = function(state) {
    if (state.eat(0x6B /* k */)) {
      if (this.regexp_eatGroupName(state)) {
        state.backReferenceNames.push(state.lastStringValue);
        return true
      }
      state.raise("Invalid named reference");
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-CharacterEscape
  pp$1.regexp_eatCharacterEscape = function(state) {
    return (
      this.regexp_eatControlEscape(state) ||
      this.regexp_eatCControlLetter(state) ||
      this.regexp_eatZero(state) ||
      this.regexp_eatHexEscapeSequence(state) ||
      this.regexp_eatRegExpUnicodeEscapeSequence(state, false) ||
      (!state.switchU && this.regexp_eatLegacyOctalEscapeSequence(state)) ||
      this.regexp_eatIdentityEscape(state)
    )
  };
  pp$1.regexp_eatCControlLetter = function(state) {
    var start = state.pos;
    if (state.eat(0x63 /* c */)) {
      if (this.regexp_eatControlLetter(state)) {
        return true
      }
      state.pos = start;
    }
    return false
  };
  pp$1.regexp_eatZero = function(state) {
    if (state.current() === 0x30 /* 0 */ && !isDecimalDigit(state.lookahead())) {
      state.lastIntValue = 0;
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ControlEscape
  pp$1.regexp_eatControlEscape = function(state) {
    var ch = state.current();
    if (ch === 0x74 /* t */) {
      state.lastIntValue = 0x09; /* \t */
      state.advance();
      return true
    }
    if (ch === 0x6E /* n */) {
      state.lastIntValue = 0x0A; /* \n */
      state.advance();
      return true
    }
    if (ch === 0x76 /* v */) {
      state.lastIntValue = 0x0B; /* \v */
      state.advance();
      return true
    }
    if (ch === 0x66 /* f */) {
      state.lastIntValue = 0x0C; /* \f */
      state.advance();
      return true
    }
    if (ch === 0x72 /* r */) {
      state.lastIntValue = 0x0D; /* \r */
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ControlLetter
  pp$1.regexp_eatControlLetter = function(state) {
    var ch = state.current();
    if (isControlLetter(ch)) {
      state.lastIntValue = ch % 0x20;
      state.advance();
      return true
    }
    return false
  };
  function isControlLetter(ch) {
    return (
      (ch >= 0x41 /* A */ && ch <= 0x5A /* Z */) ||
      (ch >= 0x61 /* a */ && ch <= 0x7A /* z */)
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-RegExpUnicodeEscapeSequence
  pp$1.regexp_eatRegExpUnicodeEscapeSequence = function(state, forceU) {
    if ( forceU === void 0 ) forceU = false;

    var start = state.pos;
    var switchU = forceU || state.switchU;

    if (state.eat(0x75 /* u */)) {
      if (this.regexp_eatFixedHexDigits(state, 4)) {
        var lead = state.lastIntValue;
        if (switchU && lead >= 0xD800 && lead <= 0xDBFF) {
          var leadSurrogateEnd = state.pos;
          if (state.eat(0x5C /* \ */) && state.eat(0x75 /* u */) && this.regexp_eatFixedHexDigits(state, 4)) {
            var trail = state.lastIntValue;
            if (trail >= 0xDC00 && trail <= 0xDFFF) {
              state.lastIntValue = (lead - 0xD800) * 0x400 + (trail - 0xDC00) + 0x10000;
              return true
            }
          }
          state.pos = leadSurrogateEnd;
          state.lastIntValue = lead;
        }
        return true
      }
      if (
        switchU &&
        state.eat(0x7B /* { */) &&
        this.regexp_eatHexDigits(state) &&
        state.eat(0x7D /* } */) &&
        isValidUnicode(state.lastIntValue)
      ) {
        return true
      }
      if (switchU) {
        state.raise("Invalid unicode escape");
      }
      state.pos = start;
    }

    return false
  };
  function isValidUnicode(ch) {
    return ch >= 0 && ch <= 0x10FFFF
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-IdentityEscape
  pp$1.regexp_eatIdentityEscape = function(state) {
    if (state.switchU) {
      if (this.regexp_eatSyntaxCharacter(state)) {
        return true
      }
      if (state.eat(0x2F /* / */)) {
        state.lastIntValue = 0x2F; /* / */
        return true
      }
      return false
    }

    var ch = state.current();
    if (ch !== 0x63 /* c */ && (!state.switchN || ch !== 0x6B /* k */)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-DecimalEscape
  pp$1.regexp_eatDecimalEscape = function(state) {
    state.lastIntValue = 0;
    var ch = state.current();
    if (ch >= 0x31 /* 1 */ && ch <= 0x39 /* 9 */) {
      do {
        state.lastIntValue = 10 * state.lastIntValue + (ch - 0x30 /* 0 */);
        state.advance();
      } while ((ch = state.current()) >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */)
      return true
    }
    return false
  };

  // Return values used by character set parsing methods, needed to
  // forbid negation of sets that can match strings.
  var CharSetNone = 0; // Nothing parsed
  var CharSetOk = 1; // Construct parsed, cannot contain strings
  var CharSetString = 2; // Construct parsed, can contain strings

  // https://www.ecma-international.org/ecma-262/8.0/#prod-CharacterClassEscape
  pp$1.regexp_eatCharacterClassEscape = function(state) {
    var ch = state.current();

    if (isCharacterClassEscape(ch)) {
      state.lastIntValue = -1;
      state.advance();
      return CharSetOk
    }

    var negate = false;
    if (
      state.switchU &&
      this.options.ecmaVersion >= 9 &&
      ((negate = ch === 0x50 /* P */) || ch === 0x70 /* p */)
    ) {
      state.lastIntValue = -1;
      state.advance();
      var result;
      if (
        state.eat(0x7B /* { */) &&
        (result = this.regexp_eatUnicodePropertyValueExpression(state)) &&
        state.eat(0x7D /* } */)
      ) {
        if (negate && result === CharSetString) { state.raise("Invalid property name"); }
        return result
      }
      state.raise("Invalid property name");
    }

    return CharSetNone
  };

  function isCharacterClassEscape(ch) {
    return (
      ch === 0x64 /* d */ ||
      ch === 0x44 /* D */ ||
      ch === 0x73 /* s */ ||
      ch === 0x53 /* S */ ||
      ch === 0x77 /* w */ ||
      ch === 0x57 /* W */
    )
  }

  // UnicodePropertyValueExpression ::
  //   UnicodePropertyName `=` UnicodePropertyValue
  //   LoneUnicodePropertyNameOrValue
  pp$1.regexp_eatUnicodePropertyValueExpression = function(state) {
    var start = state.pos;

    // UnicodePropertyName `=` UnicodePropertyValue
    if (this.regexp_eatUnicodePropertyName(state) && state.eat(0x3D /* = */)) {
      var name = state.lastStringValue;
      if (this.regexp_eatUnicodePropertyValue(state)) {
        var value = state.lastStringValue;
        this.regexp_validateUnicodePropertyNameAndValue(state, name, value);
        return CharSetOk
      }
    }
    state.pos = start;

    // LoneUnicodePropertyNameOrValue
    if (this.regexp_eatLoneUnicodePropertyNameOrValue(state)) {
      var nameOrValue = state.lastStringValue;
      return this.regexp_validateUnicodePropertyNameOrValue(state, nameOrValue)
    }
    return CharSetNone
  };

  pp$1.regexp_validateUnicodePropertyNameAndValue = function(state, name, value) {
    if (!hasOwn(state.unicodeProperties.nonBinary, name))
      { state.raise("Invalid property name"); }
    if (!state.unicodeProperties.nonBinary[name].test(value))
      { state.raise("Invalid property value"); }
  };

  pp$1.regexp_validateUnicodePropertyNameOrValue = function(state, nameOrValue) {
    if (state.unicodeProperties.binary.test(nameOrValue)) { return CharSetOk }
    if (state.switchV && state.unicodeProperties.binaryOfStrings.test(nameOrValue)) { return CharSetString }
    state.raise("Invalid property name");
  };

  // UnicodePropertyName ::
  //   UnicodePropertyNameCharacters
  pp$1.regexp_eatUnicodePropertyName = function(state) {
    var ch = 0;
    state.lastStringValue = "";
    while (isUnicodePropertyNameCharacter(ch = state.current())) {
      state.lastStringValue += codePointToString(ch);
      state.advance();
    }
    return state.lastStringValue !== ""
  };

  function isUnicodePropertyNameCharacter(ch) {
    return isControlLetter(ch) || ch === 0x5F /* _ */
  }

  // UnicodePropertyValue ::
  //   UnicodePropertyValueCharacters
  pp$1.regexp_eatUnicodePropertyValue = function(state) {
    var ch = 0;
    state.lastStringValue = "";
    while (isUnicodePropertyValueCharacter(ch = state.current())) {
      state.lastStringValue += codePointToString(ch);
      state.advance();
    }
    return state.lastStringValue !== ""
  };
  function isUnicodePropertyValueCharacter(ch) {
    return isUnicodePropertyNameCharacter(ch) || isDecimalDigit(ch)
  }

  // LoneUnicodePropertyNameOrValue ::
  //   UnicodePropertyValueCharacters
  pp$1.regexp_eatLoneUnicodePropertyNameOrValue = function(state) {
    return this.regexp_eatUnicodePropertyValue(state)
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-CharacterClass
  pp$1.regexp_eatCharacterClass = function(state) {
    if (state.eat(0x5B /* [ */)) {
      var negate = state.eat(0x5E /* ^ */);
      var result = this.regexp_classContents(state);
      if (!state.eat(0x5D /* ] */))
        { state.raise("Unterminated character class"); }
      if (negate && result === CharSetString)
        { state.raise("Negated character class may contain strings"); }
      return true
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassContents
  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassRanges
  pp$1.regexp_classContents = function(state) {
    if (state.current() === 0x5D /* ] */) { return CharSetOk }
    if (state.switchV) { return this.regexp_classSetExpression(state) }
    this.regexp_nonEmptyClassRanges(state);
    return CharSetOk
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-NonemptyClassRanges
  // https://www.ecma-international.org/ecma-262/8.0/#prod-NonemptyClassRangesNoDash
  pp$1.regexp_nonEmptyClassRanges = function(state) {
    while (this.regexp_eatClassAtom(state)) {
      var left = state.lastIntValue;
      if (state.eat(0x2D /* - */) && this.regexp_eatClassAtom(state)) {
        var right = state.lastIntValue;
        if (state.switchU && (left === -1 || right === -1)) {
          state.raise("Invalid character class");
        }
        if (left !== -1 && right !== -1 && left > right) {
          state.raise("Range out of order in character class");
        }
      }
    }
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassAtom
  // https://www.ecma-international.org/ecma-262/8.0/#prod-ClassAtomNoDash
  pp$1.regexp_eatClassAtom = function(state) {
    var start = state.pos;

    if (state.eat(0x5C /* \ */)) {
      if (this.regexp_eatClassEscape(state)) {
        return true
      }
      if (state.switchU) {
        // Make the same message as V8.
        var ch$1 = state.current();
        if (ch$1 === 0x63 /* c */ || isOctalDigit(ch$1)) {
          state.raise("Invalid class escape");
        }
        state.raise("Invalid escape");
      }
      state.pos = start;
    }

    var ch = state.current();
    if (ch !== 0x5D /* ] */) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }

    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ClassEscape
  pp$1.regexp_eatClassEscape = function(state) {
    var start = state.pos;

    if (state.eat(0x62 /* b */)) {
      state.lastIntValue = 0x08; /* <BS> */
      return true
    }

    if (state.switchU && state.eat(0x2D /* - */)) {
      state.lastIntValue = 0x2D; /* - */
      return true
    }

    if (!state.switchU && state.eat(0x63 /* c */)) {
      if (this.regexp_eatClassControlLetter(state)) {
        return true
      }
      state.pos = start;
    }

    return (
      this.regexp_eatCharacterClassEscape(state) ||
      this.regexp_eatCharacterEscape(state)
    )
  };

  // https://tc39.es/ecma262/#prod-ClassSetExpression
  // https://tc39.es/ecma262/#prod-ClassUnion
  // https://tc39.es/ecma262/#prod-ClassIntersection
  // https://tc39.es/ecma262/#prod-ClassSubtraction
  pp$1.regexp_classSetExpression = function(state) {
    var result = CharSetOk, subResult;
    if (this.regexp_eatClassSetRange(state)) ; else if (subResult = this.regexp_eatClassSetOperand(state)) {
      if (subResult === CharSetString) { result = CharSetString; }
      // https://tc39.es/ecma262/#prod-ClassIntersection
      var start = state.pos;
      while (state.eatChars([0x26, 0x26] /* && */)) {
        if (
          state.current() !== 0x26 /* & */ &&
          (subResult = this.regexp_eatClassSetOperand(state))
        ) {
          if (subResult !== CharSetString) { result = CharSetOk; }
          continue
        }
        state.raise("Invalid character in character class");
      }
      if (start !== state.pos) { return result }
      // https://tc39.es/ecma262/#prod-ClassSubtraction
      while (state.eatChars([0x2D, 0x2D] /* -- */)) {
        if (this.regexp_eatClassSetOperand(state)) { continue }
        state.raise("Invalid character in character class");
      }
      if (start !== state.pos) { return result }
    } else {
      state.raise("Invalid character in character class");
    }
    // https://tc39.es/ecma262/#prod-ClassUnion
    for (;;) {
      if (this.regexp_eatClassSetRange(state)) { continue }
      subResult = this.regexp_eatClassSetOperand(state);
      if (!subResult) { return result }
      if (subResult === CharSetString) { result = CharSetString; }
    }
  };

  // https://tc39.es/ecma262/#prod-ClassSetRange
  pp$1.regexp_eatClassSetRange = function(state) {
    var start = state.pos;
    if (this.regexp_eatClassSetCharacter(state)) {
      var left = state.lastIntValue;
      if (state.eat(0x2D /* - */) && this.regexp_eatClassSetCharacter(state)) {
        var right = state.lastIntValue;
        if (left !== -1 && right !== -1 && left > right) {
          state.raise("Range out of order in character class");
        }
        return true
      }
      state.pos = start;
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassSetOperand
  pp$1.regexp_eatClassSetOperand = function(state) {
    if (this.regexp_eatClassSetCharacter(state)) { return CharSetOk }
    return this.regexp_eatClassStringDisjunction(state) || this.regexp_eatNestedClass(state)
  };

  // https://tc39.es/ecma262/#prod-NestedClass
  pp$1.regexp_eatNestedClass = function(state) {
    var start = state.pos;
    if (state.eat(0x5B /* [ */)) {
      var negate = state.eat(0x5E /* ^ */);
      var result = this.regexp_classContents(state);
      if (state.eat(0x5D /* ] */)) {
        if (negate && result === CharSetString) {
          state.raise("Negated character class may contain strings");
        }
        return result
      }
      state.pos = start;
    }
    if (state.eat(0x5C /* \ */)) {
      var result$1 = this.regexp_eatCharacterClassEscape(state);
      if (result$1) {
        return result$1
      }
      state.pos = start;
    }
    return null
  };

  // https://tc39.es/ecma262/#prod-ClassStringDisjunction
  pp$1.regexp_eatClassStringDisjunction = function(state) {
    var start = state.pos;
    if (state.eatChars([0x5C, 0x71] /* \q */)) {
      if (state.eat(0x7B /* { */)) {
        var result = this.regexp_classStringDisjunctionContents(state);
        if (state.eat(0x7D /* } */)) {
          return result
        }
      } else {
        // Make the same message as V8.
        state.raise("Invalid escape");
      }
      state.pos = start;
    }
    return null
  };

  // https://tc39.es/ecma262/#prod-ClassStringDisjunctionContents
  pp$1.regexp_classStringDisjunctionContents = function(state) {
    var result = this.regexp_classString(state);
    while (state.eat(0x7C /* | */)) {
      if (this.regexp_classString(state) === CharSetString) { result = CharSetString; }
    }
    return result
  };

  // https://tc39.es/ecma262/#prod-ClassString
  // https://tc39.es/ecma262/#prod-NonEmptyClassString
  pp$1.regexp_classString = function(state) {
    var count = 0;
    while (this.regexp_eatClassSetCharacter(state)) { count++; }
    return count === 1 ? CharSetOk : CharSetString
  };

  // https://tc39.es/ecma262/#prod-ClassSetCharacter
  pp$1.regexp_eatClassSetCharacter = function(state) {
    var start = state.pos;
    if (state.eat(0x5C /* \ */)) {
      if (
        this.regexp_eatCharacterEscape(state) ||
        this.regexp_eatClassSetReservedPunctuator(state)
      ) {
        return true
      }
      if (state.eat(0x62 /* b */)) {
        state.lastIntValue = 0x08; /* <BS> */
        return true
      }
      state.pos = start;
      return false
    }
    var ch = state.current();
    if (ch < 0 || ch === state.lookahead() && isClassSetReservedDoublePunctuatorCharacter(ch)) { return false }
    if (isClassSetSyntaxCharacter(ch)) { return false }
    state.advance();
    state.lastIntValue = ch;
    return true
  };

  // https://tc39.es/ecma262/#prod-ClassSetReservedDoublePunctuator
  function isClassSetReservedDoublePunctuatorCharacter(ch) {
    return (
      ch === 0x21 /* ! */ ||
      ch >= 0x23 /* # */ && ch <= 0x26 /* & */ ||
      ch >= 0x2A /* * */ && ch <= 0x2C /* , */ ||
      ch === 0x2E /* . */ ||
      ch >= 0x3A /* : */ && ch <= 0x40 /* @ */ ||
      ch === 0x5E /* ^ */ ||
      ch === 0x60 /* ` */ ||
      ch === 0x7E /* ~ */
    )
  }

  // https://tc39.es/ecma262/#prod-ClassSetSyntaxCharacter
  function isClassSetSyntaxCharacter(ch) {
    return (
      ch === 0x28 /* ( */ ||
      ch === 0x29 /* ) */ ||
      ch === 0x2D /* - */ ||
      ch === 0x2F /* / */ ||
      ch >= 0x5B /* [ */ && ch <= 0x5D /* ] */ ||
      ch >= 0x7B /* { */ && ch <= 0x7D /* } */
    )
  }

  // https://tc39.es/ecma262/#prod-ClassSetReservedPunctuator
  pp$1.regexp_eatClassSetReservedPunctuator = function(state) {
    var ch = state.current();
    if (isClassSetReservedPunctuator(ch)) {
      state.lastIntValue = ch;
      state.advance();
      return true
    }
    return false
  };

  // https://tc39.es/ecma262/#prod-ClassSetReservedPunctuator
  function isClassSetReservedPunctuator(ch) {
    return (
      ch === 0x21 /* ! */ ||
      ch === 0x23 /* # */ ||
      ch === 0x25 /* % */ ||
      ch === 0x26 /* & */ ||
      ch === 0x2C /* , */ ||
      ch === 0x2D /* - */ ||
      ch >= 0x3A /* : */ && ch <= 0x3E /* > */ ||
      ch === 0x40 /* @ */ ||
      ch === 0x60 /* ` */ ||
      ch === 0x7E /* ~ */
    )
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-ClassControlLetter
  pp$1.regexp_eatClassControlLetter = function(state) {
    var ch = state.current();
    if (isDecimalDigit(ch) || ch === 0x5F /* _ */) {
      state.lastIntValue = ch % 0x20;
      state.advance();
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexEscapeSequence
  pp$1.regexp_eatHexEscapeSequence = function(state) {
    var start = state.pos;
    if (state.eat(0x78 /* x */)) {
      if (this.regexp_eatFixedHexDigits(state, 2)) {
        return true
      }
      if (state.switchU) {
        state.raise("Invalid escape");
      }
      state.pos = start;
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-DecimalDigits
  pp$1.regexp_eatDecimalDigits = function(state) {
    var start = state.pos;
    var ch = 0;
    state.lastIntValue = 0;
    while (isDecimalDigit(ch = state.current())) {
      state.lastIntValue = 10 * state.lastIntValue + (ch - 0x30 /* 0 */);
      state.advance();
    }
    return state.pos !== start
  };
  function isDecimalDigit(ch) {
    return ch >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexDigits
  pp$1.regexp_eatHexDigits = function(state) {
    var start = state.pos;
    var ch = 0;
    state.lastIntValue = 0;
    while (isHexDigit(ch = state.current())) {
      state.lastIntValue = 16 * state.lastIntValue + hexToInt(ch);
      state.advance();
    }
    return state.pos !== start
  };
  function isHexDigit(ch) {
    return (
      (ch >= 0x30 /* 0 */ && ch <= 0x39 /* 9 */) ||
      (ch >= 0x41 /* A */ && ch <= 0x46 /* F */) ||
      (ch >= 0x61 /* a */ && ch <= 0x66 /* f */)
    )
  }
  function hexToInt(ch) {
    if (ch >= 0x41 /* A */ && ch <= 0x46 /* F */) {
      return 10 + (ch - 0x41 /* A */)
    }
    if (ch >= 0x61 /* a */ && ch <= 0x66 /* f */) {
      return 10 + (ch - 0x61 /* a */)
    }
    return ch - 0x30 /* 0 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-annexB-LegacyOctalEscapeSequence
  // Allows only 0-377(octal) i.e. 0-255(decimal).
  pp$1.regexp_eatLegacyOctalEscapeSequence = function(state) {
    if (this.regexp_eatOctalDigit(state)) {
      var n1 = state.lastIntValue;
      if (this.regexp_eatOctalDigit(state)) {
        var n2 = state.lastIntValue;
        if (n1 <= 3 && this.regexp_eatOctalDigit(state)) {
          state.lastIntValue = n1 * 64 + n2 * 8 + state.lastIntValue;
        } else {
          state.lastIntValue = n1 * 8 + n2;
        }
      } else {
        state.lastIntValue = n1;
      }
      return true
    }
    return false
  };

  // https://www.ecma-international.org/ecma-262/8.0/#prod-OctalDigit
  pp$1.regexp_eatOctalDigit = function(state) {
    var ch = state.current();
    if (isOctalDigit(ch)) {
      state.lastIntValue = ch - 0x30; /* 0 */
      state.advance();
      return true
    }
    state.lastIntValue = 0;
    return false
  };
  function isOctalDigit(ch) {
    return ch >= 0x30 /* 0 */ && ch <= 0x37 /* 7 */
  }

  // https://www.ecma-international.org/ecma-262/8.0/#prod-Hex4Digits
  // https://www.ecma-international.org/ecma-262/8.0/#prod-HexDigit
  // And HexDigit HexDigit in https://www.ecma-international.org/ecma-262/8.0/#prod-HexEscapeSequence
  pp$1.regexp_eatFixedHexDigits = function(state, length) {
    var start = state.pos;
    state.lastIntValue = 0;
    for (var i = 0; i < length; ++i) {
      var ch = state.current();
      if (!isHexDigit(ch)) {
        state.pos = start;
        return false
      }
      state.lastIntValue = 16 * state.lastIntValue + hexToInt(ch);
      state.advance();
    }
    return true
  };

  // Object type used to represent tokens. Note that normally, tokens
  // simply exist as properties on the parser object. This is only
  // used for the onToken callback and the external tokenizer.

  var Token = function Token(p) {
    this.type = p.type;
    this.value = p.value;
    this.start = p.start;
    this.end = p.end;
    if (p.options.locations)
      { this.loc = new SourceLocation(p, p.startLoc, p.endLoc); }
    if (p.options.ranges)
      { this.range = [p.start, p.end]; }
  };

  // ## Tokenizer

  var pp = Parser.prototype;

  // Move to the next token

  pp.next = function(ignoreEscapeSequenceInKeyword) {
    if (!ignoreEscapeSequenceInKeyword && this.type.keyword && this.containsEsc)
      { this.raiseRecoverable(this.start, "Escape sequence in keyword " + this.type.keyword); }
    if (this.options.onToken)
      { this.options.onToken(new Token(this)); }

    this.lastTokEnd = this.end;
    this.lastTokStart = this.start;
    this.lastTokEndLoc = this.endLoc;
    this.lastTokStartLoc = this.startLoc;
    this.nextToken();
  };

  pp.getToken = function() {
    this.next();
    return new Token(this)
  };

  // If we're in an ES6 environment, make parsers iterable
  if (typeof Symbol !== "undefined")
    { pp[Symbol.iterator] = function() {
      var this$1$1 = this;

      return {
        next: function () {
          var token = this$1$1.getToken();
          return {
            done: token.type === types$1.eof,
            value: token
          }
        }
      }
    }; }

  // Toggle strict mode. Re-reads the next number or string to please
  // pedantic tests (`"use strict"; 010;` should fail).

  // Read a single token, updating the parser object's token-related
  // properties.

  pp.nextToken = function() {
    var curContext = this.curContext();
    if (!curContext || !curContext.preserveSpace) { this.skipSpace(); }

    this.start = this.pos;
    if (this.options.locations) { this.startLoc = this.curPosition(); }
    if (this.pos >= this.input.length) { return this.finishToken(types$1.eof) }

    if (curContext.override) { return curContext.override(this) }
    else { this.readToken(this.fullCharCodeAtPos()); }
  };

  pp.readToken = function(code) {
    // Identifier or keyword. '\uXXXX' sequences are allowed in
    // identifiers, so '\' also dispatches to that.
    if (isIdentifierStart(code, this.options.ecmaVersion >= 6) || code === 92 /* '\' */)
      { return this.readWord() }

    return this.getTokenFromCode(code)
  };

  pp.fullCharCodeAtPos = function() {
    var code = this.input.charCodeAt(this.pos);
    if (code <= 0xd7ff || code >= 0xdc00) { return code }
    var next = this.input.charCodeAt(this.pos + 1);
    return next <= 0xdbff || next >= 0xe000 ? code : (code << 10) + next - 0x35fdc00
  };

  pp.skipBlockComment = function() {
    var startLoc = this.options.onComment && this.curPosition();
    var start = this.pos, end = this.input.indexOf("*/", this.pos += 2);
    if (end === -1) { this.raise(this.pos - 2, "Unterminated comment"); }
    this.pos = end + 2;
    if (this.options.locations) {
      for (var nextBreak = (void 0), pos = start; (nextBreak = nextLineBreak(this.input, pos, this.pos)) > -1;) {
        ++this.curLine;
        pos = this.lineStart = nextBreak;
      }
    }
    if (this.options.onComment)
      { this.options.onComment(true, this.input.slice(start + 2, end), start, this.pos,
                             startLoc, this.curPosition()); }
  };

  pp.skipLineComment = function(startSkip) {
    var start = this.pos;
    var startLoc = this.options.onComment && this.curPosition();
    var ch = this.input.charCodeAt(this.pos += startSkip);
    while (this.pos < this.input.length && !isNewLine(ch)) {
      ch = this.input.charCodeAt(++this.pos);
    }
    if (this.options.onComment)
      { this.options.onComment(false, this.input.slice(start + startSkip, this.pos), start, this.pos,
                             startLoc, this.curPosition()); }
  };

  // Called at the start of the parse and after every token. Skips
  // whitespace and comments, and.

  pp.skipSpace = function() {
    loop: while (this.pos < this.input.length) {
      var ch = this.input.charCodeAt(this.pos);
      switch (ch) {
      case 32: case 160: // ' '
        ++this.pos;
        break
      case 13:
        if (this.input.charCodeAt(this.pos + 1) === 10) {
          ++this.pos;
        }
      case 10: case 8232: case 8233:
        ++this.pos;
        if (this.options.locations) {
          ++this.curLine;
          this.lineStart = this.pos;
        }
        break
      case 47: // '/'
        switch (this.input.charCodeAt(this.pos + 1)) {
        case 42: // '*'
          this.skipBlockComment();
          break
        case 47:
          this.skipLineComment(2);
          break
        default:
          break loop
        }
        break
      default:
        if (ch > 8 && ch < 14 || ch >= 5760 && nonASCIIwhitespace.test(String.fromCharCode(ch))) {
          ++this.pos;
        } else {
          break loop
        }
      }
    }
  };

  // Called at the end of every token. Sets `end`, `val`, and
  // maintains `context` and `exprAllowed`, and skips the space after
  // the token, so that the next one's `start` will point at the
  // right position.

  pp.finishToken = function(type, val) {
    this.end = this.pos;
    if (this.options.locations) { this.endLoc = this.curPosition(); }
    var prevType = this.type;
    this.type = type;
    this.value = val;

    this.updateContext(prevType);
  };

  // ### Token reading

  // This is the function that is called to fetch the next token. It
  // is somewhat obscure, because it works in character codes rather
  // than characters, and because operator parsing has been inlined
  // into it.
  //
  // All in the name of speed.
  //
  pp.readToken_dot = function() {
    var next = this.input.charCodeAt(this.pos + 1);
    if (next >= 48 && next <= 57) { return this.readNumber(true) }
    var next2 = this.input.charCodeAt(this.pos + 2);
    if (this.options.ecmaVersion >= 6 && next === 46 && next2 === 46) { // 46 = dot '.'
      this.pos += 3;
      return this.finishToken(types$1.ellipsis)
    } else {
      ++this.pos;
      return this.finishToken(types$1.dot)
    }
  };

  pp.readToken_slash = function() { // '/'
    var next = this.input.charCodeAt(this.pos + 1);
    if (this.exprAllowed) { ++this.pos; return this.readRegexp() }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.slash, 1)
  };

  pp.readToken_mult_modulo_exp = function(code) { // '%*'
    var next = this.input.charCodeAt(this.pos + 1);
    var size = 1;
    var tokentype = code === 42 ? types$1.star : types$1.modulo;

    // exponentiation operator ** and **=
    if (this.options.ecmaVersion >= 7 && code === 42 && next === 42) {
      ++size;
      tokentype = types$1.starstar;
      next = this.input.charCodeAt(this.pos + 2);
    }

    if (next === 61) { return this.finishOp(types$1.assign, size + 1) }
    return this.finishOp(tokentype, size)
  };

  pp.readToken_pipe_amp = function(code) { // '|&'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === code) {
      if (this.options.ecmaVersion >= 12) {
        var next2 = this.input.charCodeAt(this.pos + 2);
        if (next2 === 61) { return this.finishOp(types$1.assign, 3) }
      }
      return this.finishOp(code === 124 ? types$1.logicalOR : types$1.logicalAND, 2)
    }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(code === 124 ? types$1.bitwiseOR : types$1.bitwiseAND, 1)
  };

  pp.readToken_caret = function() { // '^'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.bitwiseXOR, 1)
  };

  pp.readToken_plus_min = function(code) { // '+-'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === code) {
      if (next === 45 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 62 &&
          (this.lastTokEnd === 0 || lineBreak.test(this.input.slice(this.lastTokEnd, this.pos)))) {
        // A `-->` line comment
        this.skipLineComment(3);
        this.skipSpace();
        return this.nextToken()
      }
      return this.finishOp(types$1.incDec, 2)
    }
    if (next === 61) { return this.finishOp(types$1.assign, 2) }
    return this.finishOp(types$1.plusMin, 1)
  };

  pp.readToken_lt_gt = function(code) { // '<>'
    var next = this.input.charCodeAt(this.pos + 1);
    var size = 1;
    if (next === code) {
      size = code === 62 && this.input.charCodeAt(this.pos + 2) === 62 ? 3 : 2;
      if (this.input.charCodeAt(this.pos + size) === 61) { return this.finishOp(types$1.assign, size + 1) }
      return this.finishOp(types$1.bitShift, size)
    }
    if (next === 33 && code === 60 && !this.inModule && this.input.charCodeAt(this.pos + 2) === 45 &&
        this.input.charCodeAt(this.pos + 3) === 45) {
      // `<!--`, an XML-style comment that should be interpreted as a line comment
      this.skipLineComment(4);
      this.skipSpace();
      return this.nextToken()
    }
    if (next === 61) { size = 2; }
    return this.finishOp(types$1.relational, size)
  };

  pp.readToken_eq_excl = function(code) { // '=!'
    var next = this.input.charCodeAt(this.pos + 1);
    if (next === 61) { return this.finishOp(types$1.equality, this.input.charCodeAt(this.pos + 2) === 61 ? 3 : 2) }
    if (code === 61 && next === 62 && this.options.ecmaVersion >= 6) { // '=>'
      this.pos += 2;
      return this.finishToken(types$1.arrow)
    }
    return this.finishOp(code === 61 ? types$1.eq : types$1.prefix, 1)
  };

  pp.readToken_question = function() { // '?'
    var ecmaVersion = this.options.ecmaVersion;
    if (ecmaVersion >= 11) {
      var next = this.input.charCodeAt(this.pos + 1);
      if (next === 46) {
        var next2 = this.input.charCodeAt(this.pos + 2);
        if (next2 < 48 || next2 > 57) { return this.finishOp(types$1.questionDot, 2) }
      }
      if (next === 63) {
        if (ecmaVersion >= 12) {
          var next2$1 = this.input.charCodeAt(this.pos + 2);
          if (next2$1 === 61) { return this.finishOp(types$1.assign, 3) }
        }
        return this.finishOp(types$1.coalesce, 2)
      }
    }
    return this.finishOp(types$1.question, 1)
  };

  pp.readToken_numberSign = function() { // '#'
    var ecmaVersion = this.options.ecmaVersion;
    var code = 35; // '#'
    if (ecmaVersion >= 13) {
      ++this.pos;
      code = this.fullCharCodeAtPos();
      if (isIdentifierStart(code, true) || code === 92 /* '\' */) {
        return this.finishToken(types$1.privateId, this.readWord1())
      }
    }

    this.raise(this.pos, "Unexpected character '" + codePointToString(code) + "'");
  };

  pp.getTokenFromCode = function(code) {
    switch (code) {
    // The interpretation of a dot depends on whether it is followed
    // by a digit or another two dots.
    case 46: // '.'
      return this.readToken_dot()

    // Punctuation tokens.
    case 40: ++this.pos; return this.finishToken(types$1.parenL)
    case 41: ++this.pos; return this.finishToken(types$1.parenR)
    case 59: ++this.pos; return this.finishToken(types$1.semi)
    case 44: ++this.pos; return this.finishToken(types$1.comma)
    case 91: ++this.pos; return this.finishToken(types$1.bracketL)
    case 93: ++this.pos; return this.finishToken(types$1.bracketR)
    case 123: ++this.pos; return this.finishToken(types$1.braceL)
    case 125: ++this.pos; return this.finishToken(types$1.braceR)
    case 58: ++this.pos; return this.finishToken(types$1.colon)

    case 96: // '`'
      if (this.options.ecmaVersion < 6) { break }
      ++this.pos;
      return this.finishToken(types$1.backQuote)

    case 48: // '0'
      var next = this.input.charCodeAt(this.pos + 1);
      if (next === 120 || next === 88) { return this.readRadixNumber(16) } // '0x', '0X' - hex number
      if (this.options.ecmaVersion >= 6) {
        if (next === 111 || next === 79) { return this.readRadixNumber(8) } // '0o', '0O' - octal number
        if (next === 98 || next === 66) { return this.readRadixNumber(2) } // '0b', '0B' - binary number
      }

    // Anything else beginning with a digit is an integer, octal
    // number, or float.
    case 49: case 50: case 51: case 52: case 53: case 54: case 55: case 56: case 57: // 1-9
      return this.readNumber(false)

    // Quotes produce strings.
    case 34: case 39: // '"', "'"
      return this.readString(code)

    // Operators are parsed inline in tiny state machines. '=' (61) is
    // often referred to. `finishOp` simply skips the amount of
    // characters it is given as second argument, and returns a token
    // of the type given by its first argument.
    case 47: // '/'
      return this.readToken_slash()

    case 37: case 42: // '%*'
      return this.readToken_mult_modulo_exp(code)

    case 124: case 38: // '|&'
      return this.readToken_pipe_amp(code)

    case 94: // '^'
      return this.readToken_caret()

    case 43: case 45: // '+-'
      return this.readToken_plus_min(code)

    case 60: case 62: // '<>'
      return this.readToken_lt_gt(code)

    case 61: case 33: // '=!'
      return this.readToken_eq_excl(code)

    case 63: // '?'
      return this.readToken_question()

    case 126: // '~'
      return this.finishOp(types$1.prefix, 1)

    case 35: // '#'
      return this.readToken_numberSign()
    }

    this.raise(this.pos, "Unexpected character '" + codePointToString(code) + "'");
  };

  pp.finishOp = function(type, size) {
    var str = this.input.slice(this.pos, this.pos + size);
    this.pos += size;
    return this.finishToken(type, str)
  };

  pp.readRegexp = function() {
    var escaped, inClass, start = this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(start, "Unterminated regular expression"); }
      var ch = this.input.charAt(this.pos);
      if (lineBreak.test(ch)) { this.raise(start, "Unterminated regular expression"); }
      if (!escaped) {
        if (ch === "[") { inClass = true; }
        else if (ch === "]" && inClass) { inClass = false; }
        else if (ch === "/" && !inClass) { break }
        escaped = ch === "\\";
      } else { escaped = false; }
      ++this.pos;
    }
    var pattern = this.input.slice(start, this.pos);
    ++this.pos;
    var flagsStart = this.pos;
    var flags = this.readWord1();
    if (this.containsEsc) { this.unexpected(flagsStart); }

    // Validate pattern
    var state = this.regexpState || (this.regexpState = new RegExpValidationState(this));
    state.reset(start, pattern, flags);
    this.validateRegExpFlags(state);
    this.validateRegExpPattern(state);

    // Create Literal#value property value.
    var value = null;
    try {
      value = new RegExp(pattern, flags);
    } catch (e) {
      // ESTree requires null if it failed to instantiate RegExp object.
      // https://github.com/estree/estree/blob/a27003adf4fd7bfad44de9cef372a2eacd527b1c/es5.md#regexpliteral
    }

    return this.finishToken(types$1.regexp, {pattern: pattern, flags: flags, value: value})
  };

  // Read an integer in the given radix. Return null if zero digits
  // were read, the integer value otherwise. When `len` is given, this
  // will return `null` unless the integer has exactly `len` digits.

  pp.readInt = function(radix, len, maybeLegacyOctalNumericLiteral) {
    // `len` is used for character escape sequences. In that case, disallow separators.
    var allowSeparators = this.options.ecmaVersion >= 12 && len === undefined;

    // `maybeLegacyOctalNumericLiteral` is true if it doesn't have prefix (0x,0o,0b)
    // and isn't fraction part nor exponent part. In that case, if the first digit
    // is zero then disallow separators.
    var isLegacyOctalNumericLiteral = maybeLegacyOctalNumericLiteral && this.input.charCodeAt(this.pos) === 48;

    var start = this.pos, total = 0, lastCode = 0;
    for (var i = 0, e = len == null ? Infinity : len; i < e; ++i, ++this.pos) {
      var code = this.input.charCodeAt(this.pos), val = (void 0);

      if (allowSeparators && code === 95) {
        if (isLegacyOctalNumericLiteral) { this.raiseRecoverable(this.pos, "Numeric separator is not allowed in legacy octal numeric literals"); }
        if (lastCode === 95) { this.raiseRecoverable(this.pos, "Numeric separator must be exactly one underscore"); }
        if (i === 0) { this.raiseRecoverable(this.pos, "Numeric separator is not allowed at the first of digits"); }
        lastCode = code;
        continue
      }

      if (code >= 97) { val = code - 97 + 10; } // a
      else if (code >= 65) { val = code - 65 + 10; } // A
      else if (code >= 48 && code <= 57) { val = code - 48; } // 0-9
      else { val = Infinity; }
      if (val >= radix) { break }
      lastCode = code;
      total = total * radix + val;
    }

    if (allowSeparators && lastCode === 95) { this.raiseRecoverable(this.pos - 1, "Numeric separator is not allowed at the last of digits"); }
    if (this.pos === start || len != null && this.pos - start !== len) { return null }

    return total
  };

  function stringToNumber(str, isLegacyOctalNumericLiteral) {
    if (isLegacyOctalNumericLiteral) {
      return parseInt(str, 8)
    }

    // `parseFloat(value)` stops parsing at the first numeric separator then returns a wrong value.
    return parseFloat(str.replace(/_/g, ""))
  }

  function stringToBigInt(str) {
    if (typeof BigInt !== "function") {
      return null
    }

    // `BigInt(value)` throws syntax error if the string contains numeric separators.
    return BigInt(str.replace(/_/g, ""))
  }

  pp.readRadixNumber = function(radix) {
    var start = this.pos;
    this.pos += 2; // 0x
    var val = this.readInt(radix);
    if (val == null) { this.raise(this.start + 2, "Expected number in radix " + radix); }
    if (this.options.ecmaVersion >= 11 && this.input.charCodeAt(this.pos) === 110) {
      val = stringToBigInt(this.input.slice(start, this.pos));
      ++this.pos;
    } else if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }
    return this.finishToken(types$1.num, val)
  };

  // Read an integer, octal integer, or floating-point number.

  pp.readNumber = function(startsWithDot) {
    var start = this.pos;
    if (!startsWithDot && this.readInt(10, undefined, true) === null) { this.raise(start, "Invalid number"); }
    var octal = this.pos - start >= 2 && this.input.charCodeAt(start) === 48;
    if (octal && this.strict) { this.raise(start, "Invalid number"); }
    var next = this.input.charCodeAt(this.pos);
    if (!octal && !startsWithDot && this.options.ecmaVersion >= 11 && next === 110) {
      var val$1 = stringToBigInt(this.input.slice(start, this.pos));
      ++this.pos;
      if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }
      return this.finishToken(types$1.num, val$1)
    }
    if (octal && /[89]/.test(this.input.slice(start, this.pos))) { octal = false; }
    if (next === 46 && !octal) { // '.'
      ++this.pos;
      this.readInt(10);
      next = this.input.charCodeAt(this.pos);
    }
    if ((next === 69 || next === 101) && !octal) { // 'eE'
      next = this.input.charCodeAt(++this.pos);
      if (next === 43 || next === 45) { ++this.pos; } // '+-'
      if (this.readInt(10) === null) { this.raise(start, "Invalid number"); }
    }
    if (isIdentifierStart(this.fullCharCodeAtPos())) { this.raise(this.pos, "Identifier directly after number"); }

    var val = stringToNumber(this.input.slice(start, this.pos), octal);
    return this.finishToken(types$1.num, val)
  };

  // Read a string value, interpreting backslash-escapes.

  pp.readCodePoint = function() {
    var ch = this.input.charCodeAt(this.pos), code;

    if (ch === 123) { // '{'
      if (this.options.ecmaVersion < 6) { this.unexpected(); }
      var codePos = ++this.pos;
      code = this.readHexChar(this.input.indexOf("}", this.pos) - this.pos);
      ++this.pos;
      if (code > 0x10FFFF) { this.invalidStringToken(codePos, "Code point out of bounds"); }
    } else {
      code = this.readHexChar(4);
    }
    return code
  };

  pp.readString = function(quote) {
    var out = "", chunkStart = ++this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(this.start, "Unterminated string constant"); }
      var ch = this.input.charCodeAt(this.pos);
      if (ch === quote) { break }
      if (ch === 92) { // '\'
        out += this.input.slice(chunkStart, this.pos);
        out += this.readEscapedChar(false);
        chunkStart = this.pos;
      } else if (ch === 0x2028 || ch === 0x2029) {
        if (this.options.ecmaVersion < 10) { this.raise(this.start, "Unterminated string constant"); }
        ++this.pos;
        if (this.options.locations) {
          this.curLine++;
          this.lineStart = this.pos;
        }
      } else {
        if (isNewLine(ch)) { this.raise(this.start, "Unterminated string constant"); }
        ++this.pos;
      }
    }
    out += this.input.slice(chunkStart, this.pos++);
    return this.finishToken(types$1.string, out)
  };

  // Reads template string tokens.

  var INVALID_TEMPLATE_ESCAPE_ERROR = {};

  pp.tryReadTemplateToken = function() {
    this.inTemplateElement = true;
    try {
      this.readTmplToken();
    } catch (err) {
      if (err === INVALID_TEMPLATE_ESCAPE_ERROR) {
        this.readInvalidTemplateToken();
      } else {
        throw err
      }
    }

    this.inTemplateElement = false;
  };

  pp.invalidStringToken = function(position, message) {
    if (this.inTemplateElement && this.options.ecmaVersion >= 9) {
      throw INVALID_TEMPLATE_ESCAPE_ERROR
    } else {
      this.raise(position, message);
    }
  };

  pp.readTmplToken = function() {
    var out = "", chunkStart = this.pos;
    for (;;) {
      if (this.pos >= this.input.length) { this.raise(this.start, "Unterminated template"); }
      var ch = this.input.charCodeAt(this.pos);
      if (ch === 96 || ch === 36 && this.input.charCodeAt(this.pos + 1) === 123) { // '`', '${'
        if (this.pos === this.start && (this.type === types$1.template || this.type === types$1.invalidTemplate)) {
          if (ch === 36) {
            this.pos += 2;
            return this.finishToken(types$1.dollarBraceL)
          } else {
            ++this.pos;
            return this.finishToken(types$1.backQuote)
          }
        }
        out += this.input.slice(chunkStart, this.pos);
        return this.finishToken(types$1.template, out)
      }
      if (ch === 92) { // '\'
        out += this.input.slice(chunkStart, this.pos);
        out += this.readEscapedChar(true);
        chunkStart = this.pos;
      } else if (isNewLine(ch)) {
        out += this.input.slice(chunkStart, this.pos);
        ++this.pos;
        switch (ch) {
        case 13:
          if (this.input.charCodeAt(this.pos) === 10) { ++this.pos; }
        case 10:
          out += "\n";
          break
        default:
          out += String.fromCharCode(ch);
          break
        }
        if (this.options.locations) {
          ++this.curLine;
          this.lineStart = this.pos;
        }
        chunkStart = this.pos;
      } else {
        ++this.pos;
      }
    }
  };

  // Reads a template token to search for the end, without validating any escape sequences
  pp.readInvalidTemplateToken = function() {
    for (; this.pos < this.input.length; this.pos++) {
      switch (this.input[this.pos]) {
      case "\\":
        ++this.pos;
        break

      case "$":
        if (this.input[this.pos + 1] !== "{") { break }
        // fall through
      case "`":
        return this.finishToken(types$1.invalidTemplate, this.input.slice(this.start, this.pos))

      case "\r":
        if (this.input[this.pos + 1] === "\n") { ++this.pos; }
        // fall through
      case "\n": case "\u2028": case "\u2029":
        ++this.curLine;
        this.lineStart = this.pos + 1;
        break
      }
    }
    this.raise(this.start, "Unterminated template");
  };

  // Used to read escaped characters

  pp.readEscapedChar = function(inTemplate) {
    var ch = this.input.charCodeAt(++this.pos);
    ++this.pos;
    switch (ch) {
    case 110: return "\n" // 'n' -> '\n'
    case 114: return "\r" // 'r' -> '\r'
    case 120: return String.fromCharCode(this.readHexChar(2)) // 'x'
    case 117: return codePointToString(this.readCodePoint()) // 'u'
    case 116: return "\t" // 't' -> '\t'
    case 98: return "\b" // 'b' -> '\b'
    case 118: return "\u000b" // 'v' -> '\u000b'
    case 102: return "\f" // 'f' -> '\f'
    case 13: if (this.input.charCodeAt(this.pos) === 10) { ++this.pos; } // '\r\n'
    case 10: // ' \n'
      if (this.options.locations) { this.lineStart = this.pos; ++this.curLine; }
      return ""
    case 56:
    case 57:
      if (this.strict) {
        this.invalidStringToken(
          this.pos - 1,
          "Invalid escape sequence"
        );
      }
      if (inTemplate) {
        var codePos = this.pos - 1;

        this.invalidStringToken(
          codePos,
          "Invalid escape sequence in template string"
        );
      }
    default:
      if (ch >= 48 && ch <= 55) {
        var octalStr = this.input.substr(this.pos - 1, 3).match(/^[0-7]+/)[0];
        var octal = parseInt(octalStr, 8);
        if (octal > 255) {
          octalStr = octalStr.slice(0, -1);
          octal = parseInt(octalStr, 8);
        }
        this.pos += octalStr.length - 1;
        ch = this.input.charCodeAt(this.pos);
        if ((octalStr !== "0" || ch === 56 || ch === 57) && (this.strict || inTemplate)) {
          this.invalidStringToken(
            this.pos - 1 - octalStr.length,
            inTemplate
              ? "Octal literal in template string"
              : "Octal literal in strict mode"
          );
        }
        return String.fromCharCode(octal)
      }
      if (isNewLine(ch)) {
        // Unicode new line characters after \ get removed from output in both
        // template literals and strings
        if (this.options.locations) { this.lineStart = this.pos; ++this.curLine; }
        return ""
      }
      return String.fromCharCode(ch)
    }
  };

  // Used to read character escape sequences ('\x', '\u', '\U').

  pp.readHexChar = function(len) {
    var codePos = this.pos;
    var n = this.readInt(16, len);
    if (n === null) { this.invalidStringToken(codePos, "Bad character escape sequence"); }
    return n
  };

  // Read an identifier, and return it as a string. Sets `this.containsEsc`
  // to whether the word contained a '\u' escape.
  //
  // Incrementally adds only escaped chars, adding other chunks as-is
  // as a micro-optimization.

  pp.readWord1 = function() {
    this.containsEsc = false;
    var word = "", first = true, chunkStart = this.pos;
    var astral = this.options.ecmaVersion >= 6;
    while (this.pos < this.input.length) {
      var ch = this.fullCharCodeAtPos();
      if (isIdentifierChar(ch, astral)) {
        this.pos += ch <= 0xffff ? 1 : 2;
      } else if (ch === 92) { // "\"
        this.containsEsc = true;
        word += this.input.slice(chunkStart, this.pos);
        var escStart = this.pos;
        if (this.input.charCodeAt(++this.pos) !== 117) // "u"
          { this.invalidStringToken(this.pos, "Expecting Unicode escape sequence \\uXXXX"); }
        ++this.pos;
        var esc = this.readCodePoint();
        if (!(first ? isIdentifierStart : isIdentifierChar)(esc, astral))
          { this.invalidStringToken(escStart, "Invalid Unicode escape"); }
        word += codePointToString(esc);
        chunkStart = this.pos;
      } else {
        break
      }
      first = false;
    }
    return word + this.input.slice(chunkStart, this.pos)
  };

  // Read an identifier or keyword token. Will check for reserved
  // words when necessary.

  pp.readWord = function() {
    var word = this.readWord1();
    var type = types$1.name;
    if (this.keywords.test(word)) {
      type = keywords[word];
    }
    return this.finishToken(type, word)
  };

  // Acorn is a tiny, fast JavaScript parser written in JavaScript.
  //
  // Acorn was written by Marijn Haverbeke, Ingvar Stepanyan, and
  // various contributors and released under an MIT license.
  //
  // Git repositories for Acorn are available at
  //
  //     http://marijnhaverbeke.nl/git/acorn
  //     https://github.com/acornjs/acorn.git
  //
  // Please use the [github bug tracker][ghbt] to report issues.
  //
  // [ghbt]: https://github.com/acornjs/acorn/issues


  var version = "8.15.0";

  Parser.acorn = {
    Parser: Parser,
    version: version,
    defaultOptions: defaultOptions,
    Position: Position,
    SourceLocation: SourceLocation,
    getLineInfo: getLineInfo,
    Node: Node,
    TokenType: TokenType,
    tokTypes: types$1,
    keywordTypes: keywords,
    TokContext: TokContext,
    tokContexts: types,
    isIdentifierChar: isIdentifierChar,
    isIdentifierStart: isIdentifierStart,
    Token: Token,
    isNewLine: isNewLine,
    lineBreak: lineBreak,
    lineBreakG: lineBreakG,
    nonASCIIwhitespace: nonASCIIwhitespace
  };

  // The main exported interface (under `self.acorn` when in the
  // browser) is a `parse` function that takes a code string and returns
  // an abstract syntax tree as specified by the [ESTree spec][estree].
  //
  // [estree]: https://github.com/estree/estree

  function parse(input, options) {
    return Parser.parse(input, options)
  }

  // This function tries to parse a single expression at a given
  // offset in a string. Useful for parsing mixed-language formats
  // that embed JavaScript expressions.

  function parseExpressionAt(input, pos, options) {
    return Parser.parseExpressionAt(input, pos, options)
  }

  // Acorn is organized as a tokenizer and a recursive-descent parser.
  // The `tokenizer` export provides an interface to the tokenizer.

  function tokenizer(input, options) {
    return Parser.tokenizer(input, options)
  }

  exports.Node = Node;
  exports.Parser = Parser;
  exports.Position = Position;
  exports.SourceLocation = SourceLocation;
  exports.TokContext = TokContext;
  exports.Token = Token;
  exports.TokenType = TokenType;
  exports.defaultOptions = defaultOptions;
  exports.getLineInfo = getLineInfo;
  exports.isIdentifierChar = isIdentifierChar;
  exports.isIdentifierStart = isIdentifierStart;
  exports.isNewLine = isNewLine;
  exports.keywordTypes = keywords;
  exports.lineBreak = lineBreak;
  exports.lineBreakG = lineBreakG;
  exports.nonASCIIwhitespace = nonASCIIwhitespace;
  exports.parse = parse;
  exports.parseExpressionAt = parseExpressionAt;
  exports.tokContexts = types;
  exports.tokTypes = types$1;
  exports.tokenizer = tokenizer;
  exports.version = version;

}));

return module.exports})({exports:{}},id=>modules[id])
modules['./xhtml.cjs']=(function(module,require){const exports=module.exports;
module.exports = {
  quot: '\u0022',
  amp: '&',
  apos: '\u0027',
  lt: '<',
  gt: '>',
  nbsp: '\u00A0',
  iexcl: '\u00A1',
  cent: '\u00A2',
  pound: '\u00A3',
  curren: '\u00A4',
  yen: '\u00A5',
  brvbar: '\u00A6',
  sect: '\u00A7',
  uml: '\u00A8',
  copy: '\u00A9',
  ordf: '\u00AA',
  laquo: '\u00AB',
  not: '\u00AC',
  shy: '\u00AD',
  reg: '\u00AE',
  macr: '\u00AF',
  deg: '\u00B0',
  plusmn: '\u00B1',
  sup2: '\u00B2',
  sup3: '\u00B3',
  acute: '\u00B4',
  micro: '\u00B5',
  para: '\u00B6',
  middot: '\u00B7',
  cedil: '\u00B8',
  sup1: '\u00B9',
  ordm: '\u00BA',
  raquo: '\u00BB',
  frac14: '\u00BC',
  frac12: '\u00BD',
  frac34: '\u00BE',
  iquest: '\u00BF',
  Agrave: '\u00C0',
  Aacute: '\u00C1',
  Acirc: '\u00C2',
  Atilde: '\u00C3',
  Auml: '\u00C4',
  Aring: '\u00C5',
  AElig: '\u00C6',
  Ccedil: '\u00C7',
  Egrave: '\u00C8',
  Eacute: '\u00C9',
  Ecirc: '\u00CA',
  Euml: '\u00CB',
  Igrave: '\u00CC',
  Iacute: '\u00CD',
  Icirc: '\u00CE',
  Iuml: '\u00CF',
  ETH: '\u00D0',
  Ntilde: '\u00D1',
  Ograve: '\u00D2',
  Oacute: '\u00D3',
  Ocirc: '\u00D4',
  Otilde: '\u00D5',
  Ouml: '\u00D6',
  times: '\u00D7',
  Oslash: '\u00D8',
  Ugrave: '\u00D9',
  Uacute: '\u00DA',
  Ucirc: '\u00DB',
  Uuml: '\u00DC',
  Yacute: '\u00DD',
  THORN: '\u00DE',
  szlig: '\u00DF',
  agrave: '\u00E0',
  aacute: '\u00E1',
  acirc: '\u00E2',
  atilde: '\u00E3',
  auml: '\u00E4',
  aring: '\u00E5',
  aelig: '\u00E6',
  ccedil: '\u00E7',
  egrave: '\u00E8',
  eacute: '\u00E9',
  ecirc: '\u00EA',
  euml: '\u00EB',
  igrave: '\u00EC',
  iacute: '\u00ED',
  icirc: '\u00EE',
  iuml: '\u00EF',
  eth: '\u00F0',
  ntilde: '\u00F1',
  ograve: '\u00F2',
  oacute: '\u00F3',
  ocirc: '\u00F4',
  otilde: '\u00F5',
  ouml: '\u00F6',
  divide: '\u00F7',
  oslash: '\u00F8',
  ugrave: '\u00F9',
  uacute: '\u00FA',
  ucirc: '\u00FB',
  uuml: '\u00FC',
  yacute: '\u00FD',
  thorn: '\u00FE',
  yuml: '\u00FF',
  OElig: '\u0152',
  oelig: '\u0153',
  Scaron: '\u0160',
  scaron: '\u0161',
  Yuml: '\u0178',
  fnof: '\u0192',
  circ: '\u02C6',
  tilde: '\u02DC',
  Alpha: '\u0391',
  Beta: '\u0392',
  Gamma: '\u0393',
  Delta: '\u0394',
  Epsilon: '\u0395',
  Zeta: '\u0396',
  Eta: '\u0397',
  Theta: '\u0398',
  Iota: '\u0399',
  Kappa: '\u039A',
  Lambda: '\u039B',
  Mu: '\u039C',
  Nu: '\u039D',
  Xi: '\u039E',
  Omicron: '\u039F',
  Pi: '\u03A0',
  Rho: '\u03A1',
  Sigma: '\u03A3',
  Tau: '\u03A4',
  Upsilon: '\u03A5',
  Phi: '\u03A6',
  Chi: '\u03A7',
  Psi: '\u03A8',
  Omega: '\u03A9',
  alpha: '\u03B1',
  beta: '\u03B2',
  gamma: '\u03B3',
  delta: '\u03B4',
  epsilon: '\u03B5',
  zeta: '\u03B6',
  eta: '\u03B7',
  theta: '\u03B8',
  iota: '\u03B9',
  kappa: '\u03BA',
  lambda: '\u03BB',
  mu: '\u03BC',
  nu: '\u03BD',
  xi: '\u03BE',
  omicron: '\u03BF',
  pi: '\u03C0',
  rho: '\u03C1',
  sigmaf: '\u03C2',
  sigma: '\u03C3',
  tau: '\u03C4',
  upsilon: '\u03C5',
  phi: '\u03C6',
  chi: '\u03C7',
  psi: '\u03C8',
  omega: '\u03C9',
  thetasym: '\u03D1',
  upsih: '\u03D2',
  piv: '\u03D6',
  ensp: '\u2002',
  emsp: '\u2003',
  thinsp: '\u2009',
  zwnj: '\u200C',
  zwj: '\u200D',
  lrm: '\u200E',
  rlm: '\u200F',
  ndash: '\u2013',
  mdash: '\u2014',
  lsquo: '\u2018',
  rsquo: '\u2019',
  sbquo: '\u201A',
  ldquo: '\u201C',
  rdquo: '\u201D',
  bdquo: '\u201E',
  dagger: '\u2020',
  Dagger: '\u2021',
  bull: '\u2022',
  hellip: '\u2026',
  permil: '\u2030',
  prime: '\u2032',
  Prime: '\u2033',
  lsaquo: '\u2039',
  rsaquo: '\u203A',
  oline: '\u203E',
  frasl: '\u2044',
  euro: '\u20AC',
  image: '\u2111',
  weierp: '\u2118',
  real: '\u211C',
  trade: '\u2122',
  alefsym: '\u2135',
  larr: '\u2190',
  uarr: '\u2191',
  rarr: '\u2192',
  darr: '\u2193',
  harr: '\u2194',
  crarr: '\u21B5',
  lArr: '\u21D0',
  uArr: '\u21D1',
  rArr: '\u21D2',
  dArr: '\u21D3',
  hArr: '\u21D4',
  forall: '\u2200',
  part: '\u2202',
  exist: '\u2203',
  empty: '\u2205',
  nabla: '\u2207',
  isin: '\u2208',
  notin: '\u2209',
  ni: '\u220B',
  prod: '\u220F',
  sum: '\u2211',
  minus: '\u2212',
  lowast: '\u2217',
  radic: '\u221A',
  prop: '\u221D',
  infin: '\u221E',
  ang: '\u2220',
  and: '\u2227',
  or: '\u2228',
  cap: '\u2229',
  cup: '\u222A',
  'int': '\u222B',
  there4: '\u2234',
  sim: '\u223C',
  cong: '\u2245',
  asymp: '\u2248',
  ne: '\u2260',
  equiv: '\u2261',
  le: '\u2264',
  ge: '\u2265',
  sub: '\u2282',
  sup: '\u2283',
  nsub: '\u2284',
  sube: '\u2286',
  supe: '\u2287',
  oplus: '\u2295',
  otimes: '\u2297',
  perp: '\u22A5',
  sdot: '\u22C5',
  lceil: '\u2308',
  rceil: '\u2309',
  lfloor: '\u230A',
  rfloor: '\u230B',
  lang: '\u2329',
  rang: '\u232A',
  loz: '\u25CA',
  spades: '\u2660',
  clubs: '\u2663',
  hearts: '\u2665',
  diams: '\u2666'
};

return module.exports})({exports:{}},id=>modules[id])
const jsx=(function(module,require){const exports=module.exports;
'use strict';

const XHTMLEntities = require('./xhtml.cjs');

const hexNumber = /^[\da-fA-F]+$/;
const decimalNumber = /^\d+$/;

// The map to `acorn-jsx` tokens from `acorn` namespace objects.
const acornJsxMap = new WeakMap();

// Get the original tokens for the given `acorn` namespace object.
function getJsxTokens(acorn) {
  acorn = acorn.Parser.acorn || acorn;
  let acornJsx = acornJsxMap.get(acorn);
  if (!acornJsx) {
    const tt = acorn.tokTypes;
    const TokContext = acorn.TokContext;
    const TokenType = acorn.TokenType;
    const tc_oTag = new TokContext('<tag', false);
    const tc_cTag = new TokContext('</tag', false);
    const tc_expr = new TokContext('<tag>...</tag>', true, true);
    const tokContexts = {
      tc_oTag: tc_oTag,
      tc_cTag: tc_cTag,
      tc_expr: tc_expr
    };
    const tokTypes = {
      jsxName: new TokenType('jsxName'),
      jsxText: new TokenType('jsxText', {beforeExpr: true}),
      jsxTagStart: new TokenType('jsxTagStart', {startsExpr: true}),
      jsxTagEnd: new TokenType('jsxTagEnd')
    };

    tokTypes.jsxTagStart.updateContext = function() {
      this.context.push(tc_expr); // treat as beginning of JSX expression
      this.context.push(tc_oTag); // start opening tag context
      this.exprAllowed = false;
    };
    tokTypes.jsxTagEnd.updateContext = function(prevType) {
      let out = this.context.pop();
      if (out === tc_oTag && prevType === tt.slash || out === tc_cTag) {
        this.context.pop();
        this.exprAllowed = this.curContext() === tc_expr;
      } else {
        this.exprAllowed = true;
      }
    };

    acornJsx = { tokContexts: tokContexts, tokTypes: tokTypes };
    acornJsxMap.set(acorn, acornJsx);
  }

  return acornJsx;
}

// Transforms JSX element name to string.

function getQualifiedJSXName(object) {
  if (!object)
    return object;

  if (object.type === 'JSXIdentifier')
    return object.name;

  if (object.type === 'JSXNamespacedName')
    return object.namespace.name + ':' + object.name.name;

  if (object.type === 'JSXMemberExpression')
    return getQualifiedJSXName(object.object) + '.' +
    getQualifiedJSXName(object.property);
}

module.exports = function(options) {
  options = options || {};
  return function(Parser) {
    return plugin({
      allowNamespaces: options.allowNamespaces !== false,
      allowNamespacedObjects: !!options.allowNamespacedObjects
    }, Parser);
  };
};

// This is `tokTypes` of the peer dep.
// This can be different instances from the actual `tokTypes` this plugin uses.
Object.defineProperty(module.exports, "tokTypes", {
  get: function get_tokTypes() {
    return getJsxTokens(require("./acorn.cjs")).tokTypes;
  },
  configurable: true,
  enumerable: true
});

function plugin(options, Parser) {
  const acorn = Parser.acorn || require("./acorn.cjs");
  const acornJsx = getJsxTokens(acorn);
  const tt = acorn.tokTypes;
  const tok = acornJsx.tokTypes;
  const tokContexts = acorn.tokContexts;
  const tc_oTag = acornJsx.tokContexts.tc_oTag;
  const tc_cTag = acornJsx.tokContexts.tc_cTag;
  const tc_expr = acornJsx.tokContexts.tc_expr;
  const isNewLine = acorn.isNewLine;
  const isIdentifierStart = acorn.isIdentifierStart;
  const isIdentifierChar = acorn.isIdentifierChar;

  return class extends Parser {
    // Expose actual `tokTypes` and `tokContexts` to other plugins.
    static get acornJsx() {
      return acornJsx;
    }

    // Reads inline JSX contents token.
    jsx_readToken() {
      let out = '', chunkStart = this.pos;
      for (;;) {
        if (this.pos >= this.input.length)
          this.raise(this.start, 'Unterminated JSX contents');
        let ch = this.input.charCodeAt(this.pos);

        switch (ch) {
        case 60: // '<'
        case 123: // '{'
          if (this.pos === this.start) {
            if (ch === 60 && this.exprAllowed) {
              ++this.pos;
              return this.finishToken(tok.jsxTagStart);
            }
            return this.getTokenFromCode(ch);
          }
          out += this.input.slice(chunkStart, this.pos);
          return this.finishToken(tok.jsxText, out);

        case 38: // '&'
          out += this.input.slice(chunkStart, this.pos);
          out += this.jsx_readEntity();
          chunkStart = this.pos;
          break;

        case 62: // '>'
        case 125: // '}'
          this.raise(
            this.pos,
            "Unexpected token `" + this.input[this.pos] + "`. Did you mean `" +
              (ch === 62 ? "&gt;" : "&rbrace;") + "` or " + "`{\"" + this.input[this.pos] + "\"}" + "`?"
          );

        default:
          if (isNewLine(ch)) {
            out += this.input.slice(chunkStart, this.pos);
            out += this.jsx_readNewLine(true);
            chunkStart = this.pos;
          } else {
            ++this.pos;
          }
        }
      }
    }

    jsx_readNewLine(normalizeCRLF) {
      let ch = this.input.charCodeAt(this.pos);
      let out;
      ++this.pos;
      if (ch === 13 && this.input.charCodeAt(this.pos) === 10) {
        ++this.pos;
        out = normalizeCRLF ? '\n' : '\r\n';
      } else {
        out = String.fromCharCode(ch);
      }
      if (this.options.locations) {
        ++this.curLine;
        this.lineStart = this.pos;
      }

      return out;
    }

    jsx_readString(quote) {
      let out = '', chunkStart = ++this.pos;
      for (;;) {
        if (this.pos >= this.input.length)
          this.raise(this.start, 'Unterminated string constant');
        let ch = this.input.charCodeAt(this.pos);
        if (ch === quote) break;
        if (ch === 38) { // '&'
          out += this.input.slice(chunkStart, this.pos);
          out += this.jsx_readEntity();
          chunkStart = this.pos;
        } else if (isNewLine(ch)) {
          out += this.input.slice(chunkStart, this.pos);
          out += this.jsx_readNewLine(false);
          chunkStart = this.pos;
        } else {
          ++this.pos;
        }
      }
      out += this.input.slice(chunkStart, this.pos++);
      return this.finishToken(tt.string, out);
    }

    jsx_readEntity() {
      let str = '', count = 0, entity;
      let ch = this.input[this.pos];
      if (ch !== '&')
        this.raise(this.pos, 'Entity must start with an ampersand');
      let startPos = ++this.pos;
      while (this.pos < this.input.length && count++ < 10) {
        ch = this.input[this.pos++];
        if (ch === ';') {
          if (str[0] === '#') {
            if (str[1] === 'x') {
              str = str.substr(2);
              if (hexNumber.test(str))
                entity = String.fromCharCode(parseInt(str, 16));
            } else {
              str = str.substr(1);
              if (decimalNumber.test(str))
                entity = String.fromCharCode(parseInt(str, 10));
            }
          } else {
            entity = XHTMLEntities[str];
          }
          break;
        }
        str += ch;
      }
      if (!entity) {
        this.pos = startPos;
        return '&';
      }
      return entity;
    }

    // Read a JSX identifier (valid tag or attribute name).
    //
    // Optimized version since JSX identifiers can't contain
    // escape characters and so can be read as single slice.
    // Also assumes that first character was already checked
    // by isIdentifierStart in readToken.

    jsx_readWord() {
      let ch, start = this.pos;
      do {
        ch = this.input.charCodeAt(++this.pos);
      } while (isIdentifierChar(ch) || ch === 45); // '-'
      return this.finishToken(tok.jsxName, this.input.slice(start, this.pos));
    }

    // Parse next token as JSX identifier

    jsx_parseIdentifier() {
      let node = this.startNode();
      if (this.type === tok.jsxName)
        node.name = this.value;
      else if (this.type.keyword)
        node.name = this.type.keyword;
      else
        this.unexpected();
      this.next();
      return this.finishNode(node, 'JSXIdentifier');
    }

    // Parse namespaced identifier.

    jsx_parseNamespacedName() {
      let startPos = this.start, startLoc = this.startLoc;
      let name = this.jsx_parseIdentifier();
      if (!options.allowNamespaces || !this.eat(tt.colon)) return name;
      var node = this.startNodeAt(startPos, startLoc);
      node.namespace = name;
      node.name = this.jsx_parseIdentifier();
      return this.finishNode(node, 'JSXNamespacedName');
    }

    // Parses element name in any form - namespaced, member
    // or single identifier.

    jsx_parseElementName() {
      if (this.type === tok.jsxTagEnd) return '';
      let startPos = this.start, startLoc = this.startLoc;
      let node = this.jsx_parseNamespacedName();
      if (this.type === tt.dot && node.type === 'JSXNamespacedName' && !options.allowNamespacedObjects) {
        this.unexpected();
      }
      while (this.eat(tt.dot)) {
        let newNode = this.startNodeAt(startPos, startLoc);
        newNode.object = node;
        newNode.property = this.jsx_parseIdentifier();
        node = this.finishNode(newNode, 'JSXMemberExpression');
      }
      return node;
    }

    // Parses any type of JSX attribute value.

    jsx_parseAttributeValue() {
      switch (this.type) {
      case tt.braceL:
        let node = this.jsx_parseExpressionContainer();
        if (node.expression.type === 'JSXEmptyExpression')
          this.raise(node.start, 'JSX attributes must only be assigned a non-empty expression');
        return node;

      case tok.jsxTagStart:
      case tt.string:
        return this.parseExprAtom();

      default:
        this.raise(this.start, 'JSX value should be either an expression or a quoted JSX text');
      }
    }

    // JSXEmptyExpression is unique type since it doesn't actually parse anything,
    // and so it should start at the end of last read token (left brace) and finish
    // at the beginning of the next one (right brace).

    jsx_parseEmptyExpression() {
      let node = this.startNodeAt(this.lastTokEnd, this.lastTokEndLoc);
      return this.finishNodeAt(node, 'JSXEmptyExpression', this.start, this.startLoc);
    }

    // Parses JSX expression enclosed into curly brackets.

    jsx_parseExpressionContainer() {
      let node = this.startNode();
      this.next();
      node.expression = this.type === tt.braceR
        ? this.jsx_parseEmptyExpression()
        : this.parseExpression();
      this.expect(tt.braceR);
      return this.finishNode(node, 'JSXExpressionContainer');
    }

    // Parses following JSX attribute name-value pair.

    jsx_parseAttribute() {
      let node = this.startNode();
      if (this.eat(tt.braceL)) {
        this.expect(tt.ellipsis);
        node.argument = this.parseMaybeAssign();
        this.expect(tt.braceR);
        return this.finishNode(node, 'JSXSpreadAttribute');
      }
      node.name = this.jsx_parseNamespacedName();
      node.value = this.eat(tt.eq) ? this.jsx_parseAttributeValue() : null;
      return this.finishNode(node, 'JSXAttribute');
    }

    // Parses JSX opening tag starting after '<'.

    jsx_parseOpeningElementAt(startPos, startLoc) {
      let node = this.startNodeAt(startPos, startLoc);
      node.attributes = [];
      let nodeName = this.jsx_parseElementName();
      if (nodeName) node.name = nodeName;
      while (this.type !== tt.slash && this.type !== tok.jsxTagEnd)
        node.attributes.push(this.jsx_parseAttribute());
      node.selfClosing = this.eat(tt.slash);
      this.expect(tok.jsxTagEnd);
      return this.finishNode(node, nodeName ? 'JSXOpeningElement' : 'JSXOpeningFragment');
    }

    // Parses JSX closing tag starting after '</'.

    jsx_parseClosingElementAt(startPos, startLoc) {
      let node = this.startNodeAt(startPos, startLoc);
      let nodeName = this.jsx_parseElementName();
      if (nodeName) node.name = nodeName;
      this.expect(tok.jsxTagEnd);
      return this.finishNode(node, nodeName ? 'JSXClosingElement' : 'JSXClosingFragment');
    }

    // Parses entire JSX element, including it's opening tag
    // (starting after '<'), attributes, contents and closing tag.

    jsx_parseElementAt(startPos, startLoc) {
      let node = this.startNodeAt(startPos, startLoc);
      let children = [];
      let openingElement = this.jsx_parseOpeningElementAt(startPos, startLoc);
      let closingElement = null;

      if (!openingElement.selfClosing) {
        contents: for (;;) {
          switch (this.type) {
          case tok.jsxTagStart:
            startPos = this.start; startLoc = this.startLoc;
            this.next();
            if (this.eat(tt.slash)) {
              closingElement = this.jsx_parseClosingElementAt(startPos, startLoc);
              break contents;
            }
            children.push(this.jsx_parseElementAt(startPos, startLoc));
            break;

          case tok.jsxText:
            children.push(this.parseExprAtom());
            break;

          case tt.braceL:
            children.push(this.jsx_parseExpressionContainer());
            break;

          default:
            this.unexpected();
          }
        }
        if (getQualifiedJSXName(closingElement.name) !== getQualifiedJSXName(openingElement.name)) {
          this.raise(
            closingElement.start,
            'Expected corresponding JSX closing tag for <' + getQualifiedJSXName(openingElement.name) + '>');
        }
      }
      let fragmentOrElement = openingElement.name ? 'Element' : 'Fragment';

      node['opening' + fragmentOrElement] = openingElement;
      node['closing' + fragmentOrElement] = closingElement;
      node.children = children;
      if (this.type === tt.relational && this.value === "<") {
        this.raise(this.start, "Adjacent JSX elements must be wrapped in an enclosing tag");
      }
      return this.finishNode(node, 'JSX' + fragmentOrElement);
    }

    // Parse JSX text

    jsx_parseText() {
      let node = this.parseLiteral(this.value);
      node.type = "JSXText";
      return node;
    }

    // Parses entire JSX element from current position.

    jsx_parseElement() {
      let startPos = this.start, startLoc = this.startLoc;
      this.next();
      return this.jsx_parseElementAt(startPos, startLoc);
    }

    parseExprAtom(refShortHandDefaultPos) {
      if (this.type === tok.jsxText)
        return this.jsx_parseText();
      else if (this.type === tok.jsxTagStart)
        return this.jsx_parseElement();
      else
        return super.parseExprAtom(refShortHandDefaultPos);
    }

    readToken(code) {
      let context = this.curContext();

      if (context === tc_expr) return this.jsx_readToken();

      if (context === tc_oTag || context === tc_cTag) {
        if (isIdentifierStart(code)) return this.jsx_readWord();

        if (code == 62) {
          ++this.pos;
          return this.finishToken(tok.jsxTagEnd);
        }

        if ((code === 34 || code === 39) && context == tc_oTag)
          return this.jsx_readString(code);
      }

      if (code === 60 && this.exprAllowed && this.input.charCodeAt(this.pos + 1) !== 33) {
        ++this.pos;
        return this.finishToken(tok.jsxTagStart);
      }
      return super.readToken(code);
    }

    updateContext(prevType) {
      if (this.type == tt.braceL) {
        var curContext = this.curContext();
        if (curContext == tc_oTag) this.context.push(tokContexts.b_expr);
        else if (curContext == tc_expr) this.context.push(tokContexts.b_tmpl);
        else super.updateContext(prevType);
        this.exprAllowed = true;
      } else if (this.type === tt.slash && prevType === tok.jsxTagStart) {
        this.context.length -= 2; // do not consider JSX expr -> JSX open tag -> ... anymore
        this.context.push(tc_cTag); // reconsider as closing tag context
        this.exprAllowed = false;
      } else {
        return super.updateContext(prevType);
      }
    }
  };
}

return module.exports})({exports:{}},id=>modules[id])
const arity={"abs":1,"sqrt":1,"sin":1,"cos":1,"tan":1,"tanh":1,"atanh":1,"exp":1,"log":1,"log10":1,"round":1,"floor":1,"ceil":1,"min":2,"max":2,"pow":2,"atan2":2}
const templates={"badge":"<UI title=\"标记\">\n  <Param name=\"caption\" value=\"已完成\"/>\n  <Param name=\"tone\" value={1}/>\n  <Badge color={tone}>{caption}</Badge>\n</UI>\n","checklist":"<UI title=\"独立清单\">\n  <Param name=\"caption\" value=\"出发前核对\"/>\n  <Param name=\"items\" value=\"车票|行李|证件\"/>\n  <Param name=\"checked\" value=\"none\"/>\n  <Checklist label={caption} items={items} checked={checked}/>\n</UI>\n","comparison":"<UI title=\"前后对照\">\n  <Param name=\"caption\" value=\"两个版本的差异\"/>\n  <Param name=\"columns\" value=\"项目|原版|新版\"/>\n  <Param name=\"rows\" value=\"交付时间（天）|7|5;退换期限（天）|14|14;包装|纸盒|纸袋\"/>\n  <Comparison label={caption} columns={columns} rows={rows} delta/>\n</UI>\n","entry":"<UI title=\"条目\">\n  <Param name=\"caption\" value=\"标题\"/>\n  <Param name=\"body\" value=\"主要内容\"/>\n  <Param name=\"hint\" value=\"附加说明\"/>\n  <Stack><Heading>{caption}</Heading><Text>{body}</Text><Note>{hint}</Note></Stack>\n</UI>\n","heading":"<UI title=\"标题\">\n  <Param name=\"caption\" value=\"项目概览\"/>\n  <Heading>{caption}</Heading>\n</UI>\n","hub":"<UI title=\"中心关系\">\n  <Param name=\"center\" value=\"中心\"/>\n  <Param name=\"left\" value=\"输入\"/>\n  <Param name=\"right\" value=\"输出\"/>\n  <Param name=\"caption\" value=\"虚线表示外围节点与中心的关联，无方向。\"/>\n  <Network layout=\"hub\" label={caption}><Node label={center}/><Node label={left}/><Node label={right}/></Network>\n</UI>\n","icon":"<UI title=\"图标\">\n  <Param name=\"symbol\" value=\"layers\"/>\n  <Param name=\"tone\" value={1}/>\n  <Icon name={symbol} color={tone}/>\n</UI>\n","interval-relation":"<UI title=\"区间关系\">\n  <Param name=\"width\" value={4}/>\n  <Param name=\"step\" value={2}/>\n  <Param name=\"unit\" value=\"块\"/>\n  <State name=\"shift\" initial={step}/>\n  <Let name=\"shared\" value={max(0,width-shift)}/>\n  <Let name=\"gap\" value={max(0,shift-width)}/>\n  <Legend><Key color={1} label=\"首次覆盖\"/><Key color={2} label=\"移动后覆盖\"/><Key mark=\"empty\" label=\"本行未覆盖\"/></Legend>\n  <Band label=\"第一次\" value={width} cells={12} max={12} unit={unit}/>\n  <Band label=\"第二次\" value={width} cells={12} max={12} unit={unit} bind=\"shift\" color={2}/>\n  <Slider label=\"移动步长\" bind=\"shift\" min={0} max={12-width} unit={unit}/>\n  <Text>每格代表 1 {unit}。{shift===width?\"两次刚好衔接\":shift<width?\"重复覆盖 \":\"中间漏掉 \"}{shift===width?\"\":shared+gap}{shift===width?\"\":unit}。</Text>\n</UI>\n","interval":"<UI title=\"区间\">\n  <Param name=\"caption\" value=\"覆盖范围\"/>\n  <Param name=\"offset\" value={2}/>\n  <Param name=\"length\" value={4}/>\n  <Param name=\"total\" value={12}/>\n  <Band label={caption} value={length} start={offset} max={total} cells={total}/>\n</UI>\n","layers":"<UI title=\"层级关系\">\n  <Param name=\"top\" value=\"上层\"/>\n  <Param name=\"left\" value=\"分支一\"/>\n  <Param name=\"right\" value=\"分支二\"/>\n  <Param name=\"caption\" value=\"连线从上到下表示隶属关系。\"/>\n  <Network layout=\"layers\" label={caption}>\n    <Layer><Node label={top}/></Layer>\n    <Layer><Node label={left}/><Node label={right}/></Layer>\n  </Network>\n</UI>\n","matrix":"<UI title=\"点阵\">\n  <Param name=\"caption\" value=\"有色为选中，灰色为未选中\"/>\n  <Param name=\"pattern\" value=\"1010|0110|0011|1001\"/>\n  <Param name=\"depth\" value={1}/>\n  <Matrix label={caption} pattern={pattern} layers={depth}/>\n</UI>\n","metric":"<UI title=\"数值\">\n  <Param name=\"caption\" value=\"数量\"/>\n  <Param name=\"amount\" value={120}/>\n  <Metric label={caption} value={amount}/>\n</UI>\n","plane":"<UI title=\"二维选取\">\n  <Param name=\"horizontal\" value={30}/>\n  <Param name=\"vertical\" value={70}/>\n  <State name=\"a\" initial={horizontal}/>\n  <State name=\"b\" initial={vertical}/>\n  <Plane bindX=\"a\" bindY=\"b\" label=\"横轴向右、纵轴向上增加。拖动圆点选取坐标，色块标出从原点到该点的范围。\"/>\n  <Slider label=\"横坐标\" bind=\"a\" min={0} max={100}/>\n  <Slider label=\"纵坐标\" bind=\"b\" min={0} max={100}/>\n</UI>\n","progress":"<UI title=\"比例条\">\n  <Param name=\"caption\" value=\"完成量\"/>\n  <Param name=\"amount\" value={65}/>\n  <Param name=\"total\" value={100}/>\n  <Param name=\"segments\" value={1}/>\n  <Param name=\"tone\" value={1}/>\n  <Band label={caption} value={amount} max={total} cells={segments} color={tone} fraction slim/>\n</UI>\n","ratio-product":"<UI title=\"比例乘积\">\n  <Param name=\"start\" value={60}/>\n  <State name=\"a\" initial={start}/>\n  <State name=\"b\" initial={40}/>\n  <Plane label=\"拖动圆点调整两个比例，色块占比为两者乘积。竖线间隔为总宽的 10%。\" bindX=\"a\" bindY=\"b\" color={2}/>\n  <Slider label=\"横向比例\" min={0} max={100} unit=\"%\" bind=\"a\"/>\n  <Slider label=\"纵向比例\" min={0} max={100} unit=\"%\" bind=\"b\"/>\n  <Metric label=\"乘积占比\" value={a*b/100} unit=\"%\"/>\n</UI>\n","stars":"<UI title=\"星级\">\n  <Param name=\"caption\" value=\"评分\"/>\n  <Param name=\"score\" value={4.5}/>\n  <Stars label={caption} value={score}/>\n</UI>\n","steps":"<UI title=\"有序步骤\">\n  <Param name=\"first\" value=\"准备\"/>\n  <Param name=\"second\" value=\"执行\"/>\n  <Param name=\"third\" value=\"复核\"/>\n  <Param name=\"done\" value={1}/>\n  <Steps done={done}><Text>{first}</Text><Text>{second}</Text><Text>{third}</Text></Steps>\n  <Note>勾号表示已完成。</Note>\n</UI>\n","tabs":"<UI title=\"分类切换\">\n  <Param name=\"caption\" value=\"按主题浏览\"/>\n  <Param name=\"options\" value=\"入门|进阶|实践\"/>\n  <Param name=\"panels\" value=\"了解基本概念;比较常用方法;完成练习并复盘\"/>\n  <Param name=\"start\" value={0}/>\n  <Tabs label={caption} options={options} panels={panels} initial={start}/>\n</UI>\n","task-tracker":"<UI title={title}>\n  <Param name=\"title\" value=\"任务追踪\"/>\n  <Param name=\"scope\" value=\"工坊 · 进行中与今日完成\"/>\n  <Param name=\"updated\" value=\"示例 · 09:00\"/>\n  <Param name=\"items\" value=\"101|needs_you|确认活动海报终稿|两版配色待选|工坊||选择方案 A 或方案 B|已上传两版预览|0;102|in_progress|预订排练场地|场馆正在核对档期|工坊|Issue example/events#23|确认周五上午时段|已提交两处备选场地|2;104|waiting|确认物资配送时段|等待承运方回复|工坊||收到时段后通知前台|已发预约单 #D4|0;107|done|归档场地定金收据|收据已入账|工坊||无需后续操作|收据编号 R-204 已核对|0\"/>\n  <TaskTracker scope={scope} updated={updated} items={items} mode=\"single\"/>\n</UI>\n","team-tracker":"<UI title={title}>\n  <Param name=\"title\" value=\"团队任务追踪\"/>\n  <Param name=\"scope\" value=\"全部成员 · 进行中与今日完成\"/>\n  <Param name=\"updated\" value=\"示例 · 09:00\"/>\n  <Param name=\"bots\" value=\"工坊;活动;运营;归档|paused\"/>\n  <Param name=\"items\" value=\"101|needs_you|确认活动海报终稿|两版配色待选|工坊||选择方案 A 或方案 B|已上传两版预览|0;102|in_progress|预订排练场地|场馆正在核对档期|活动|Issue example/events#23|确认周五上午时段|已提交两处备选场地|3;104|waiting|确认物资配送时段|等待承运方回复|||收到时段后通知前台|已发预约单 #D4|0;107|done|归档场地定金收据|收据已入账|活动||无需后续操作|收据编号 R-204 已核对|0;108|done|发布公开日程表|日历已更新|工坊|PR #19|保持变更同步|已核对 4 个时段|0\"/>\n  <Param name=\"pageSize\" value={4}/>\n  <TaskTracker scope={scope} updated={updated} bots={bots} items={items} mode=\"team\" pageSize={pageSize}/>\n</UI>\n","workspace-automation-timeline":"<UI title={heading}>\n  <Param name=\"heading\" value=\"自动化排程时间轴\"/>\n  <Param name=\"tzBadge\" value=\"基准时区：未知\"/>\n  <Param name=\"overlapPrefix\" value=\"实测轨道 \"/>\n  <Param name=\"overlapSuffix\" value=\" 重叠\"/>\n  <Param name=\"noOverlapText\" value=\"无重叠\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"absentText\" value=\"无任务\"/>\n  <Param name=\"jobALabel\" value=\"任务 A\"/>\n  <Param name=\"jobAStart\" value={-1}/>\n  <Param name=\"jobADur\" value={-1}/>\n  <Param name=\"jobBLabel\" value=\"任务 B\"/>\n  <Param name=\"jobBStart\" value={-1}/>\n  <Param name=\"jobBDur\" value={-1}/>\n  <Param name=\"jobCLabel\" value=\"任务 C\"/>\n  <Param name=\"jobCStart\" value={-1}/>\n  <Param name=\"jobCDur\" value={-1}/>\n  <Param name=\"hourUnit\" value=\" 小时\"/>\n  <Param name=\"kIdle\" value=\"空闲时段\"/>\n  <Param name=\"timelineLabel\" value=\"24 小时排程轨道（区分已实测、无任务与未知轨道，跨午夜折返）\"/>\n  <Param name=\"showSchedule\" value={0}/>\n  <Param name=\"scheduleColumns\" value=\"任务|窗口与重叠|上次与下次\"/>\n  <Param name=\"scheduleRows\" value=\"未提供排程|未知|未知\"/>\n  <Param name=\"tzFold\" value=\"展开：排程口径说明\"/>\n  <Param name=\"tzNote\" value=\"时间轴与重叠徽章仅统计上方已实测任务；无任务和未知轨道不计入重叠，也不显示为空闲。跨午夜任务自动折返。\"/>\n  <Let name=\"isAbsA\" value={jobAStart===-2?1:0}/>\n  <Let name=\"isAbsB\" value={jobBStart===-2?1:0}/>\n  <Let name=\"isAbsC\" value={jobCStart===-2?1:0}/>\n  <Let name=\"hasA\" value={jobAStart>=0&&jobAStart<=24&&jobADur>=0&&jobADur<=24?1:0}/>\n  <Let name=\"hasB\" value={jobBStart>=0&&jobBStart<=24&&jobBDur>=0&&jobBDur<=24?1:0}/>\n  <Let name=\"hasC\" value={jobCStart>=0&&jobCStart<=24&&jobCDur>=0&&jobCDur<=24?1:0}/>\n  <Let name=\"isUnkA\" value={hasA===0&&isAbsA===0?1:0}/>\n  <Let name=\"isUnkB\" value={hasB===0&&isAbsB===0?1:0}/>\n  <Let name=\"isUnkC\" value={hasC===0&&isAbsC===0?1:0}/>\n  <Let name=\"knownLanes\" value={hasA+hasB+hasC}/>\n  <Let name=\"unknownLanes\" value={isUnkA+isUnkB+isUnkC}/>\n  <Let name=\"allLanes\" value={knownLanes===3?1:0}/>\n  <Let name=\"noUnknowns\" value={unknownLanes===0?1:0}/>\n  <Let name=\"anyLane\" value={knownLanes>0?1:0}/>\n  <Let name=\"aS\" value={hasA?round(jobAStart*3600)%86400:0}/>\n  <Let name=\"aD\" value={hasA?min(86400,max(0,round(jobADur*3600))):0}/>\n  <Let name=\"a1\" value={min(aD,86400-aS)}/>\n  <Let name=\"a2\" value={max(0,aD-a1)}/>\n  <Let name=\"aEnd\" value={(aS+aD)%86400}/>\n  <Let name=\"aSH\" value={floor(aS/3600)}/>\n  <Let name=\"aSM\" value={floor((aS%3600)/60)}/>\n  <Let name=\"aSS\" value={aS%60}/>\n  <Let name=\"aEH\" value={aS+aD===86400&&aD>0?24:floor(aEnd/3600)}/>\n  <Let name=\"aEM\" value={aS+aD===86400&&aD>0?0:floor((aEnd%3600)/60)}/>\n  <Let name=\"aES\" value={aS+aD===86400&&aD>0?0:aEnd%60}/>\n  <Let name=\"aDurR\" value={round(100*aD/3600)/100}/>\n  <Let name=\"bS\" value={hasB?round(jobBStart*3600)%86400:0}/>\n  <Let name=\"bD\" value={hasB?min(86400,max(0,round(jobBDur*3600))):0}/>\n  <Let name=\"b1\" value={min(bD,86400-bS)}/>\n  <Let name=\"b2\" value={max(0,bD-b1)}/>\n  <Let name=\"bEnd\" value={(bS+bD)%86400}/>\n  <Let name=\"bSH\" value={floor(bS/3600)}/>\n  <Let name=\"bSM\" value={floor((bS%3600)/60)}/>\n  <Let name=\"bSS\" value={bS%60}/>\n  <Let name=\"bEH\" value={bS+bD===86400&&bD>0?24:floor(bEnd/3600)}/>\n  <Let name=\"bEM\" value={bS+bD===86400&&bD>0?0:floor((bEnd%3600)/60)}/>\n  <Let name=\"bES\" value={bS+bD===86400&&bD>0?0:bEnd%60}/>\n  <Let name=\"bDurR\" value={round(100*bD/3600)/100}/>\n  <Let name=\"cS\" value={hasC?round(jobCStart*3600)%86400:0}/>\n  <Let name=\"cD\" value={hasC?min(86400,max(0,round(jobCDur*3600))):0}/>\n  <Let name=\"c1\" value={min(cD,86400-cS)}/>\n  <Let name=\"c2\" value={max(0,cD-c1)}/>\n  <Let name=\"cEnd\" value={(cS+cD)%86400}/>\n  <Let name=\"cSH\" value={floor(cS/3600)}/>\n  <Let name=\"cSM\" value={floor((cS%3600)/60)}/>\n  <Let name=\"cSS\" value={cS%60}/>\n  <Let name=\"cEH\" value={cS+cD===86400&&cD>0?24:floor(cEnd/3600)}/>\n  <Let name=\"cEM\" value={cS+cD===86400&&cD>0?0:floor((cEnd%3600)/60)}/>\n  <Let name=\"cES\" value={cS+cD===86400&&cD>0?0:cEnd%60}/>\n  <Let name=\"cDurR\" value={round(100*cD/3600)/100}/>\n  <Let name=\"ovAB\" value={hasA&&hasB?max(0,min(aS+a1,bS+b1)-max(aS,bS))+max(0,min(aS+a1,b2)-aS)+max(0,min(a2,bS+b1)-bS)+min(a2,b2):0}/>\n  <Let name=\"ovAC\" value={hasA&&hasC?max(0,min(aS+a1,cS+c1)-max(aS,cS))+max(0,min(aS+a1,c2)-aS)+max(0,min(a2,cS+c1)-cS)+min(a2,c2):0}/>\n  <Let name=\"ovBC\" value={hasB&&hasC?max(0,min(bS+b1,cS+c1)-max(bS,cS))+max(0,min(bS+b1,c2)-bS)+max(0,min(b2,cS+c1)-cS)+min(b2,c2):0}/>\n  <Let name=\"ovABC\" value={allLanes?max(0,min(aS+a1,min(bS+b1,cS+c1))-max(aS,max(bS,cS)))+max(0,min(aS+a1,min(bS+b1,c2))-max(aS,bS))+max(0,min(aS+a1,min(b2,cS+c1))-max(aS,cS))+max(0,min(aS+a1,min(b2,c2))-aS)+max(0,min(a2,min(bS+b1,cS+c1))-max(bS,cS))+max(0,min(a2,min(bS+b1,c2))-bS)+max(0,min(a2,min(b2,cS+c1))-cS)+min(a2,min(b2,c2)):0}/>\n  <Let name=\"overlapSec\" value={ovAB+ovAC+ovBC-2*ovABC}/>\n  <Let name=\"roundedOverlap\" value={round(100*overlapSec/3600)/100}/>\n  <Let name=\"hasCollision\" value={overlapSec>0?1:0}/>\n  <Row>\n    <Icon name=\"clock\" color={3}/>\n    <Badge color={1}>{tzBadge}</Badge>\n    <Badge color={hasCollision?4:(noUnknowns?1:4)}>{hasCollision?overlapPrefix+knownLanes+\": \"+(roundedOverlap>0?roundedOverlap:\"<0.01\")+hourUnit+overlapSuffix:(noUnknowns?overlapPrefix+knownLanes+\": \"+noOverlapText:overlapPrefix+knownLanes+\": \"+missingText)}</Badge>\n    <Show when={unknownLanes>0}>\n      <Badge color={4}>{unknownLanes+\" / 3 \"+missingText}</Badge>\n    </Show>\n  </Row>\n  <Stack>\n    <Row>\n      <Badge color={hasA?1:(isAbsA?5:4)}>1</Badge>\n      <Stack><Text>{hasA?jobALabel+\": \"+(aSH<10?\"0\":\"\")+aSH+\":\"+(aSM<10?\"0\":\"\")+aSM+(aSS>0?(\":\"+(aSS<10?\"0\":\"\")+aSS):\"\")+\"–\"+(aEH<10?\"0\":\"\")+aEH+\":\"+(aEM<10?\"0\":\"\")+aEM+(aES>0?(\":\"+(aES<10?\"0\":\"\")+aES):\"\")+\" (\"+(aD>0&&aDurR===0?\"<0.01\":aDurR)+hourUnit+\")\":(isAbsA?jobALabel+\": \"+absentText:jobALabel+\": \"+missingText)}</Text></Stack>\n    </Row>\n    <Row>\n      <Badge color={hasB?2:(isAbsB?5:4)}>2</Badge>\n      <Stack><Text>{hasB?jobBLabel+\": \"+(bSH<10?\"0\":\"\")+bSH+\":\"+(bSM<10?\"0\":\"\")+bSM+(bSS>0?(\":\"+(bSS<10?\"0\":\"\")+bSS):\"\")+\"–\"+(bEH<10?\"0\":\"\")+bEH+\":\"+(bEM<10?\"0\":\"\")+bEM+(bES>0?(\":\"+(bES<10?\"0\":\"\")+bES):\"\")+\" (\"+(bD>0&&bDurR===0?\"<0.01\":bDurR)+hourUnit+\")\":(isAbsB?jobBLabel+\": \"+absentText:jobBLabel+\": \"+missingText)}</Text></Stack>\n    </Row>\n    <Row>\n      <Badge color={hasC?3:(isAbsC?5:4)}>3</Badge>\n      <Stack><Text>{hasC?jobCLabel+\": \"+(cSH<10?\"0\":\"\")+cSH+\":\"+(cSM<10?\"0\":\"\")+cSM+(cSS>0?(\":\"+(cSS<10?\"0\":\"\")+cSS):\"\")+\"–\"+(cEH<10?\"0\":\"\")+cEH+\":\"+(cEM<10?\"0\":\"\")+cEM+(cES>0?(\":\"+(cES<10?\"0\":\"\")+cES):\"\")+\" (\"+(cD>0&&cDurR===0?\"<0.01\":cDurR)+hourUnit+\")\":(isAbsC?jobCLabel+\": \"+absentText:jobCLabel+\": \"+missingText)}</Text></Stack>\n    </Row>\n  </Stack>\n  <Show when={anyLane>0}>\n    <Legend>\n      <Key mark=\"empty\" label={kIdle}/>\n    </Legend>\n  </Show>\n  <Show when={anyLane>0}>\n    <Diagram width={360} height={106} label={timelineLabel}>\n      <Line x1={12} y1={8} x2={12} y2={82} color={5} opacity={0.22} stroke={1}/>\n      <Line x1={96} y1={8} x2={96} y2={82} color={5} opacity={0.22} stroke={1}/>\n      <Line x1={180} y1={8} x2={180} y2={82} color={5} opacity={0.22} stroke={1}/>\n      <Line x1={264} y1={8} x2={264} y2={82} color={5} opacity={0.22} stroke={1}/>\n      <Line x1={348} y1={8} x2={348} y2={82} color={5} opacity={0.22} stroke={1}/>\n      <Rect x={12} y={12} width={hasA?336:0} height={18} color={5} opacity={0.14}/>\n      <Rect x={12} y={36} width={hasB?336:0} height={18} color={5} opacity={0.14}/>\n      <Rect x={12} y={60} width={hasC?336:0} height={18} color={5} opacity={0.14}/>\n      <Rect x={12+aS*336/86400} y={12} width={a1*336/86400} height={18} color={1}/>\n      <Rect x={12} y={12} width={a2*336/86400} height={18} color={1}/>\n      <Rect x={12+bS*336/86400} y={36} width={b1*336/86400} height={18} color={2}/>\n      <Rect x={12} y={36} width={b2*336/86400} height={18} color={2}/>\n      <Rect x={12+cS*336/86400} y={60} width={c1*336/86400} height={18} color={3}/>\n      <Rect x={12} y={60} width={c2*336/86400} height={18} color={3}/>\n      <Label x={180} y={24} text={hasA?\"\":(isAbsA?jobALabel+\": \"+absentText:jobALabel+\": \"+missingText)} color={isAbsA?5:4} size={10}/>\n      <Label x={180} y={48} text={hasB?\"\":(isAbsB?jobBLabel+\": \"+absentText:jobBLabel+\": \"+missingText)} color={isAbsB?5:4} size={10}/>\n      <Label x={180} y={72} text={hasC?\"\":(isAbsC?jobCLabel+\": \"+absentText:jobCLabel+\": \"+missingText)} color={isAbsC?5:4} size={10}/>\n      <Label x={12} y={96} text=\"00:00\" color={5} size={10}/>\n      <Label x={96} y={96} text=\"06:00\" color={5} size={10}/>\n      <Label x={180} y={96} text=\"12:00\" color={5} size={10}/>\n      <Label x={264} y={96} text=\"18:00\" color={5} size={10}/>\n      <Label x={348} y={96} text=\"24:00\" color={5} size={10}/>\n    </Diagram>\n  </Show>\n  <Show when={anyLane===0}>\n    <Box>\n      <Text>{tzNote}</Text>\n    </Box>\n  </Show>\n  <Show when={showSchedule>0}>\n    <Table label={heading} columns={scheduleColumns} rows={scheduleRows} filter/>\n  </Show>\n  <Show when={anyLane>0}>\n    <Fold label={tzFold}>\n      <Text>{tzNote}</Text>\n    </Fold>\n  </Show>\n</UI>\n","workspace-checkup":"<UI title={heading}>\n  <Param name=\"heading\" value=\"工作区总览\"/>\n  <Param name=\"scopeBadge\" value=\"只读报告 · 仅限授权范围，无操作\"/>\n  <Param name=\"confirmedCount\" value={-1}/>\n  <Param name=\"unverifiedCount\" value={-1}/>\n  <Param name=\"clearCount\" value={-1}/>\n  <Param name=\"waitingCount\" value={-1}/>\n  <Param name=\"confirmedLabel\" value=\"已证实问题\"/>\n  <Param name=\"unverifiedLabel\" value=\"未知\"/>\n  <Param name=\"clearLabel\" value=\"无异常\"/>\n  <Param name=\"waitingLabel\" value=\"待负责人决定\"/>\n  <Param name=\"sectionOptions\" value=\"理解工作区（6）|优化工作区（7）\"/>\n  <Param name=\"topicColumns\" value=\"主题与问题|一句话结论\"/>\n  <Param name=\"uRowsA\" value=\"协作层级 · 谁负责哪一步？|[未知] 未提供授权读数;指令审计 · 哪些规则生效？|[未知] 未提供授权读数;依赖影响 · 删掉会断什么？|[未知] 未提供授权读数\"/>\n  <Param name=\"uRowsB\" value=\"权限边界 · 谁能写或外发？|[未知] 未提供授权读数;完成证据 · 算真正完成吗？|[未知] 未提供授权读数;上次对照 · 相比成功变了啥？|[未知] 未提供授权读数\"/>\n  <Param name=\"uNamesA\" value=\"协作层级|指令审计|依赖影响\"/>\n  <Param name=\"uDetailsA\" value=\"[workflow-hierarchy] 未知：尚未提供角色与审批回执。可问 Agent：「谁负责工作流的每一步？」;[context-audit] 未知：尚未提供规则加载与读取回执。可问 Agent：「哪些规则真正到达了 Agent？」;[dependency-map] 未知：尚未提供组件依赖清单。可问 Agent：「移除这个工具或规则会影响什么？」\"/>\n  <Param name=\"uNamesB\" value=\"权限边界|完成证据|上次对照\"/>\n  <Param name=\"uDetailsB\" value=\"[permission-map] 未知：尚未提供权限盘点记录。可问 Agent：「哪些 Agent 可以读写、发布或消费？」;[completion-evidence] 未知：尚未提供各阶段验收证据。可问 Agent：「当前交付的完成证据到哪一步？」;[run-diff] 未知：尚未提供上次成功与本次快照。可问 Agent：「和上次成功相比到底变了什么？」\"/>\n  <Param name=\"oRowsA\" value=\"资源监控 · 什么占了电脑？|[未知] 未提供授权读数;排程时间轴 · 夜间重叠吗？|[未知] 未提供授权读数;工作历史 · 时间花在哪了？|[未知] 未提供授权读数;交接等待 · 卡在哪个环节？|[未知] 未提供授权读数\"/>\n  <Param name=\"oRowsB\" value=\"模型额度 · 什么耗了高阶池？|[未知] 未提供授权读数;决策积压 · 等我拍板什么？|[未知] 未提供授权读数;清理候选 · 哪些值得处理？|[未知] 未提供授权读数\"/>\n  <Param name=\"oNamesA\" value=\"资源监控|排程时间轴|工作历史|交接等待\"/>\n  <Param name=\"oDetailsA\" value=\"[resource-monitor] 未知：尚未提供磁盘、内存与进程实测。可问 Agent：「什么在消耗我的电脑资源？」;[automation-timeline] 未知：尚未提供定时任务排程与时区。可问 Agent：「夜间有哪些定时任务会重叠？」;[work-history] 未知：尚未提供活动工时记录。可问 Agent：「本周 Agent 时间花在哪里？」;[handoff-delays] 未知：尚未提供交接阶段回执。可问 Agent：「工作交接卡在哪个环节？」\"/>\n  <Param name=\"oNamesB\" value=\"模型额度|决策积压|清理候选\"/>\n  <Param name=\"oDetailsB\" value=\"[cost-usage] 未知：尚未提供账单或高阶额度池导出。可问 Agent：「哪类任务消耗了高阶模型额度？」;[decision-backlog] 未知：尚未提供待决事项清单。可问 Agent：「有哪些待决事项以及各解锁什么？」;[cleanup] 未知：尚未提供分支、文件与进程盘点。可问 Agent：「哪些分支、文件和进程值得清理？」\"/>\n  <State name=\"uGroup\" initial={0}/>\n  <State name=\"oGroup\" initial={0}/>\n  <Let name=\"hasC\" value={confirmedCount>=0?1:0}/>\n  <Let name=\"hasU\" value={unverifiedCount>=0?1:0}/>\n  <Let name=\"hasK\" value={clearCount>=0?1:0}/>\n  <Let name=\"hasW\" value={waitingCount>=0?1:0}/>\n  <Let name=\"allCounts\" value={hasC&&hasU&&hasK?1:0}/>\n  <Let name=\"totalTopics\" value={allCounts?confirmedCount+unverifiedCount+clearCount:0}/>\n  <Row>\n    <Icon name=\"layers\" color={1}/>\n    <Badge color={1}>{scopeBadge}</Badge>\n  </Row>\n  <Grid>\n    <Metric label={confirmedLabel} value={hasC?confirmedCount:unverifiedLabel} color={2}/>\n    <Metric label={unverifiedLabel} value={hasU?unverifiedCount:unverifiedLabel} color={5}/>\n    <Metric label={clearLabel} value={hasK?clearCount:unverifiedLabel} color={1}/>\n    <Metric label={waitingLabel} value={hasW?waitingCount:unverifiedLabel} color={4}/>\n  </Grid>\n  <Show when={allCounts>0}>\n    <Note>{confirmedLabel+\": \"+confirmedCount+\" + \"+unverifiedLabel+\": \"+unverifiedCount+\" + \"+clearLabel+\": \"+clearCount+\" = \"+totalTopics+\" · \"+waitingLabel+\": \"+(hasW?waitingCount:unverifiedLabel)}</Note>\n  </Show>\n  <Tabs label={heading} options={sectionOptions}>\n    <Stack>\n      <Table label=\"1–3\" columns={topicColumns} rows={uRowsA}/>\n      <Table label=\"4–6\" columns={topicColumns} rows={uRowsB}/>\n      <Fold label=\"1–6 · 1–3 / 4–6\">\n        <Choice bind=\"uGroup\" label=\"1–6\" options=\"1–3|4–6\"/>\n        <Show when={uGroup===0}>\n          <Tabs label=\"1–3\" options={uNamesA} panels={uDetailsA}/>\n        </Show>\n        <Show when={uGroup===1}>\n          <Tabs label=\"4–6\" options={uNamesB} panels={uDetailsB}/>\n        </Show>\n      </Fold>\n    </Stack>\n    <Stack>\n      <Table label=\"1–4\" columns={topicColumns} rows={oRowsA}/>\n      <Table label=\"5–7\" columns={topicColumns} rows={oRowsB}/>\n      <Fold label=\"1–7 · 1–4 / 5–7\">\n        <Choice bind=\"oGroup\" label=\"1–7\" options=\"1–4|5–7\"/>\n        <Show when={oGroup===0}>\n          <Tabs label=\"1–4\" options={oNamesA} panels={oDetailsA}/>\n        </Show>\n        <Show when={oGroup===1}>\n          <Tabs label=\"5–7\" options={oNamesB} panels={oDetailsB}/>\n        </Show>\n      </Fold>\n    </Stack>\n  </Tabs>\n</UI>\n","workspace-cleanup":"<UI title={heading}>\n  <Param name=\"heading\" value=\"工作区清理候选\"/>\n  <Param name=\"reclaimSuffix\" value=\" 唯一磁盘估算\"/>\n  <Param name=\"safetyBadge\" value=\"仅盘点 · 不执行删除\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"uniqueLabel\" value=\"唯一磁盘估算\"/>\n  <Param name=\"uniqueDiskGb\" value={-1}/>\n  <Param name=\"sharedLabel\" value=\"共享缓存（计 1 次）\"/>\n  <Param name=\"sharedDiskGb\" value={-1}/>\n  <Param name=\"ramLabel\" value=\"闲置进程内存\"/>\n  <Param name=\"idleRamGb\" value={-1}/>\n  <Param name=\"uncertainLabel\" value=\"待核实项\"/>\n  <Param name=\"uncertainCount\" value={-1}/>\n  <Param name=\"showCandidates\" value={0}/>\n  <Param name=\"candidatesLabel\" value=\"废弃分支、重复文件与闲置进程候选清单\"/>\n  <Param name=\"candidateColumns\" value=\"候选项与大小|状态与活跃|清理前保留\"/>\n  <Param name=\"candidateRows\" value=\"未提供候选|未知|先核对授权清单\"/>\n  <Param name=\"cautionRow\" value={0}/>\n  <Param name=\"showChecklist\" value={0}/>\n  <Param name=\"preserveFold\" value=\"展开：清理前保留核对清单（仅本地）\"/>\n  <Param name=\"preserveLabel\" value=\"安全保留检查\"/>\n  <Param name=\"preserveItems\" value=\"核对废弃分支无未保存提交或待审内容|确认共享缓存未被其他活跃工作树依赖|记录闲置进程对应会话并导出必要日志\"/>\n  <Param name=\"preserveChecked\" value=\"none\"/>\n  <Param name=\"takeaway\" value=\"唯一磁盘可回收估算与共享缓存、进程内存分开列示，不混加不同单位也不重复计入共享项。本视图和清单均为只读，不会删除文件、分支或结束进程。\"/>\n  <Let name=\"hasUnique\" value={uniqueDiskGb>=0?1:0}/>\n  <Let name=\"hasShared\" value={sharedDiskGb>=0?1:0}/>\n  <Let name=\"hasRam\" value={idleRamGb>=0?1:0}/>\n  <Let name=\"hasUncertain\" value={uncertainCount>=0?1:0}/>\n  <Row>\n    <Icon name=\"desktop\" color={2}/>\n    <Badge color={hasUnique?2:4}>{hasUnique?\"~\"+uniqueDiskGb+\" GB\"+reclaimSuffix:uniqueLabel+\": \"+missingText}</Badge>\n    <Badge color={4}>{safetyBadge}</Badge>\n  </Row>\n  <Grid>\n    <Metric label={uniqueLabel} value={hasUnique?uniqueDiskGb+\" GB\":missingText} color={hasUnique?1:4}/>\n    <Metric label={sharedLabel} value={hasShared?sharedDiskGb+\" GB\":missingText} color={hasShared?3:4}/>\n    <Metric label={ramLabel} value={hasRam?idleRamGb+\" GB\":missingText} color={hasRam?5:4}/>\n    <Metric label={uncertainLabel} value={hasUncertain?uncertainCount:missingText} color={4}/>\n  </Grid>\n  <Show when={showCandidates>0}>\n    <Table label={candidatesLabel} columns={candidateColumns} rows={candidateRows} active={cautionRow} filter/>\n  </Show>\n  <Show when={showChecklist>0}>\n    <Fold label={preserveFold}>\n      <Checklist label={preserveLabel} items={preserveItems} checked={preserveChecked}/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-completion-evidence":"<UI title={heading}>\n  <Param name=\"heading\" value=\"完成证据链\"/>\n  <Param name=\"gapBadge\" value=\"存在未验证阶段\"/>\n  <Param name=\"completeBadge\" value=\"4 项阶段均已证实\"/>\n  <Param name=\"verifiedSuffix\" value=\" 步已证实\"/>\n  <Param name=\"verifiedTag\" value=\"✓ 已验证\"/>\n  <Param name=\"unverifiedTag\" value=\"未验证\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"progressLabel\" value=\"已验证阶段\"/>\n  <Param name=\"stage1\" value=\"构建阶段 · 尚未提供证据\"/>\n  <Param name=\"stage1Verified\" value={-1}/>\n  <Param name=\"stage2\" value=\"测试阶段 · 尚未提供证据\"/>\n  <Param name=\"stage2Verified\" value={-1}/>\n  <Param name=\"stage3\" value=\"部署阶段 · 尚未提供证据\"/>\n  <Param name=\"stage3Verified\" value={-1}/>\n  <Param name=\"stage4\" value=\"真实用户确认 · 尚未提供证据\"/>\n  <Param name=\"stage4Verified\" value={-1}/>\n  <Param name=\"showEvidence\" value={0}/>\n  <Param name=\"evidenceLabel\" value=\"各阶段承诺结果与现有证据\"/>\n  <Param name=\"evidenceColumns\" value=\"阶段与承诺|当前证据|判定\"/>\n  <Param name=\"evidenceRows\" value=\"构建|未知|未知;测试|未知|未知;部署|未知|未知;用户验收|未知|未知\"/>\n  <Param name=\"showChecklist\" value={0}/>\n  <Param name=\"remainingFold\" value=\"展开：剩余验收项（仅本地核对）\"/>\n  <Param name=\"remainingItems\" value=\"核对构建产物与校验和|确认自动化测试结果|在目标环境与真实设备上验收\"/>\n  <Param name=\"takeaway\" value=\"构建、测试与部署均不等于真实用户验收；未提供回执的阶段保持未知。\"/>\n  <Let name=\"k1\" value={stage1Verified===0||stage1Verified===1?1:0}/>\n  <Let name=\"k2\" value={stage2Verified===0||stage2Verified===1?1:0}/>\n  <Let name=\"k3\" value={stage3Verified===0||stage3Verified===1?1:0}/>\n  <Let name=\"k4\" value={stage4Verified===0||stage4Verified===1?1:0}/>\n  <Let name=\"s1\" value={stage1Verified===1?1:0}/>\n  <Let name=\"s2\" value={stage2Verified===1?1:0}/>\n  <Let name=\"s3\" value={stage3Verified===1?1:0}/>\n  <Let name=\"s4\" value={stage4Verified===1?1:0}/>\n  <Let name=\"knownStages\" value={k1+k2+k3+k4}/>\n  <Let name=\"verifiedSteps\" value={s1+s2+s3+s4}/>\n  <Row>\n    <Icon name=\"check\" color={knownStages===4&&verifiedSteps===4?1:4}/>\n    <Badge color={knownStages===4?(verifiedSteps<4?4:1):4}>{knownStages===4?(verifiedSteps<4?gapBadge:completeBadge):missingText}</Badge>\n    <Show when={knownStages===4}>\n      <Badge color={1}>{verifiedSteps+\" / 4\"+verifiedSuffix}</Badge>\n    </Show>\n    <Show when={knownStages>0&&knownStages<4}>\n      <Badge color={4}>{verifiedSteps+\" / 4\"+verifiedSuffix+\" · \"+(4-knownStages)+\" \"+missingText}</Badge>\n    </Show>\n  </Row>\n  <Show when={knownStages===4}>\n    <Band label={progressLabel} value={verifiedSteps} max={4} cells={4} color={1} inline percent/>\n  </Show>\n  <Steps>\n    <Row>\n      <Badge color={s1?1:(k1?4:5)}>{s1?verifiedTag:(k1?unverifiedTag:missingText)}</Badge>\n      <Text>{stage1}</Text>\n    </Row>\n    <Row>\n      <Badge color={s2?1:(k2?4:5)}>{s2?verifiedTag:(k2?unverifiedTag:missingText)}</Badge>\n      <Text>{stage2}</Text>\n    </Row>\n    <Row>\n      <Badge color={s3?1:(k3?4:5)}>{s3?verifiedTag:(k3?unverifiedTag:missingText)}</Badge>\n      <Text>{stage3}</Text>\n    </Row>\n    <Row>\n      <Badge color={s4?1:(k4?4:5)}>{s4?verifiedTag:(k4?unverifiedTag:missingText)}</Badge>\n      <Text>{stage4}</Text>\n    </Row>\n  </Steps>\n  <Show when={showEvidence>0}>\n    <Table label={evidenceLabel} columns={evidenceColumns} rows={evidenceRows}/>\n  </Show>\n  <Show when={showChecklist>0}>\n    <Fold label={remainingFold}>\n      <Checklist label={remainingFold} items={remainingItems} checked=\"none\"/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-context-audit":"<UI title={heading}>\n  <Param name=\"heading\" value=\"指令上下文审计\"/>\n  <Param name=\"conflictCount\" value={-1}/>\n  <Param name=\"conflictSuffix\" value=\" 条规则冲突\"/>\n  <Param name=\"unverifiedCount\" value={-1}/>\n  <Param name=\"unverifiedSuffix\" value=\" 项证据未知\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"availableLabel\" value=\"磁盘可用\"/>\n  <Param name=\"availableCount\" value={-1}/>\n  <Param name=\"loadedLabel\" value=\"已加载\"/>\n  <Param name=\"loadedCount\" value={-1}/>\n  <Param name=\"readLabel\" value=\"已读取\"/>\n  <Param name=\"readCount\" value={-1}/>\n  <Param name=\"appliedLabel\" value=\"已验证生效\"/>\n  <Param name=\"appliedCount\" value={-1}/>\n  <Param name=\"ladderSteps\" value=\"磁盘可用|会话已加载|轨迹已读取|结果已生效\"/>\n  <Param name=\"showSources\" value={0}/>\n  <Param name=\"sourcesLabel\" value=\"Markdown 指令来源、作用域、优先级与证据状态\"/>\n  <Param name=\"sourceColumns\" value=\"来源与状态|发现\"/>\n  <Param name=\"sourceRows\" value=\"指令来源 · 未知|未提供授权清单\"/>\n  <Param name=\"showConflicts\" value={0}/>\n  <Param name=\"collisionFold\" value=\"展开：冲突规则并排对照\"/>\n  <Param name=\"collisionColumns\" value=\"检查项|规则 A|规则 B\"/>\n  <Param name=\"collisionRows\" value=\"规则状态|未知|未知\"/>\n  <Param name=\"takeaway\" value=\"文件存在仅代表可用，读取回执也不能证明规则已被执行；缺失记录的维度应标为未知。\"/>\n  <Let name=\"hasConflict\" value={conflictCount>=0?1:0}/>\n  <Let name=\"hasUnverified\" value={unverifiedCount>=0?1:0}/>\n  <Let name=\"hasAvailable\" value={availableCount>=0?1:0}/>\n  <Let name=\"hasLoaded\" value={loadedCount>=0?1:0}/>\n  <Let name=\"hasRead\" value={readCount>=0?1:0}/>\n  <Let name=\"hasApplied\" value={appliedCount>=0?1:0}/>\n  <Row>\n    <Icon name=\"layers\" color={3}/>\n    <Show when={hasConflict>0}>\n      <Badge color={conflictCount>0?4:1}>{conflictCount+conflictSuffix}</Badge>\n    </Show>\n    <Show when={hasUnverified>0}>\n      <Badge color={unverifiedCount>0?2:5}>{unverifiedCount+unverifiedSuffix}</Badge>\n    </Show>\n    <Show when={hasConflict===0&&hasUnverified===0}>\n      <Badge color={4}>{missingText}</Badge>\n    </Show>\n  </Row>\n  <Grid>\n    <Metric label={availableLabel} value={hasAvailable?availableCount:missingText} color={5}/>\n    <Metric label={loadedLabel} value={hasLoaded?loadedCount:missingText} color={1}/>\n    <Metric label={readLabel} value={hasRead?readCount:missingText} color={3}/>\n    <Metric label={appliedLabel} value={hasApplied?appliedCount:missingText} color={2}/>\n  </Grid>\n  <Flow steps={ladderSteps} color={3}/>\n  <Show when={showSources>0}>\n    <Table label={sourcesLabel} columns={sourceColumns} rows={sourceRows} filter/>\n  </Show>\n  <Show when={showConflicts>0&&conflictCount!==0}>\n    <Fold label={collisionFold}>\n      <Comparison label={collisionFold} columns={collisionColumns} rows={collisionRows}/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-cost-usage":"<UI title={heading}>\n  <Param name=\"heading\" value=\"模型与额度消耗\"/>\n  <Param name=\"poolBadgePrefix\" value=\"高阶额度池 \"/>\n  <Param name=\"poolMissingBadge\" value=\"高阶额度池：未知\"/>\n  <Param name=\"chargeLabel\" value=\"已出账费用\"/>\n  <Param name=\"chargeValue\" value=\"未知\"/>\n  <Param name=\"estimateLabel\" value=\"估算费用（未出账）\"/>\n  <Param name=\"estimateValue\" value=\"未知\"/>\n  <Param name=\"poolLabel\" value=\"高阶包含额度已用\"/>\n  <Param name=\"poolPct\" value={-1}/>\n  <Param name=\"poolMissingText\" value=\"未知\"/>\n  <Param name=\"poolMissingNote\" value=\"缺少有效的高阶模型额度池导出记录，额度使用率保持未知；已核实的账单与估算仍单独列示。\"/>\n  <Param name=\"unpricedLabel\" value=\"未计价项\"/>\n  <Param name=\"unpricedValue\" value=\"未知\"/>\n  <Param name=\"allowanceLabel\" value=\"高阶模型包含额度使用率\"/>\n  <Param name=\"showUsage\" value={0}/>\n  <Param name=\"usageLabel\" value=\"按工作类型与额度池拆分：明确区分实付、估算、限额与未知\"/>\n  <Param name=\"usageColumns\" value=\"任务与额度池|金额或占比|口径与备注\"/>\n  <Param name=\"usageRows\" value=\"未提供明细|未知|未提供授权用量导出\"/>\n  <Param name=\"topRow\" value={0}/>\n  <Param name=\"caveatFold\" value=\"展开：账单口径与只读限制\"/>\n  <Param name=\"caveatBody\" value=\"已出账费用、未出账估算、套餐包含额度与未知项分列展示，不混加为单一总额。本视图不主动请求任何模型服务商计费接口。\"/>\n  <Let name=\"hasPool\" value={poolPct>=0&&poolPct<=100?1:0}/>\n  <Let name=\"safePoolPct\" value={hasPool?poolPct:0}/>\n  <Row>\n    <Icon name=\"memory\" color={hasPool?3:4}/>\n    <Badge color={hasPool?3:4}>{hasPool?poolBadgePrefix+safePoolPct+\"%\":poolMissingBadge}</Badge>\n    <Badge color={2}>{unpricedLabel+\": \"+unpricedValue}</Badge>\n  </Row>\n  <Grid>\n    <Metric label={chargeLabel} value={chargeValue} color={1}/>\n    <Metric label={estimateLabel} value={estimateValue} color={2}/>\n    <Metric label={poolLabel} value={hasPool?safePoolPct+\"%\":poolMissingText} color={hasPool?3:4}/>\n    <Metric label={unpricedLabel} value={unpricedValue} color={4}/>\n  </Grid>\n  <Show when={hasPool>0}>\n    <Band label={allowanceLabel} value={safePoolPct} max={100} unit=\"%\" color={3} inline slim/>\n  </Show>\n  <Show when={hasPool===0}>\n    <Box>\n      <Text>{poolMissingNote}</Text>\n    </Box>\n  </Show>\n  <Show when={showUsage>0}>\n    <Table label={usageLabel} columns={usageColumns} rows={usageRows} active={topRow} filter/>\n  </Show>\n  <Fold label={caveatFold}>\n    <Text>{caveatBody}</Text>\n  </Fold>\n</UI>\n","workspace-decision-backlog":"<UI title={heading}>\n  <Param name=\"heading\" value=\"待决策积压\"/>\n  <Param name=\"waitingSuffix\" value=\" 项等待负责人\"/>\n  <Param name=\"unlockPrefix\" value=\"去重解锁 \"/>\n  <Param name=\"clearBadge\" value=\"当前无待决事项\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"waitingLabel\" value=\"待决事项\"/>\n  <Param name=\"waitingCount\" value={-1}/>\n  <Param name=\"blockedLabel\" value=\"唯一受阻任务\"/>\n  <Param name=\"blockedCount\" value={-1}/>\n  <Param name=\"oldestLabel\" value=\"最长等待\"/>\n  <Param name=\"oldestWait\" value=\"未知\"/>\n  <Param name=\"showLinks\" value={0}/>\n  <Param name=\"linksLabel\" value=\"已核实解锁路径（待决事项 → 下游任务，共享任务仅计 1 次）\"/>\n  <Param name=\"linkColumns\" value=\"待决事项 → 下游任务|解锁条件\"/>\n  <Param name=\"linkRows\" value=\"待决项 A → 下游任务 A|未知\"/>\n  <Param name=\"showDetails\" value={0}/>\n  <Param name=\"backlogLabel\" value=\"等待决策清单与下游影响\"/>\n  <Param name=\"backlogColumns\" value=\"待决事项|等待与状态|解锁下游\"/>\n  <Param name=\"backlogRows\" value=\"待决项 A|未知|未知\"/>\n  <Param name=\"emptyNote\" value=\"当前没有等待负责人拍板的事项。新增待决项后，将在此显示待决清单与已核实解锁路径。\"/>\n  <Param name=\"noteFold\" value=\"展开：去重口径与审批边界说明\"/>\n  <Param name=\"noteBody\" value=\"受阻任务按唯一任务去重计数（同一任务被多项决策阻塞只计 1 次）；仅在提供已核实下游链接时列出解锁路径。筛选表格仅在本地按名称检索，不按行号跨表耦合，也不会提交审批或变更状态。\"/>\n  <Let name=\"hasWaiting\" value={waitingCount>=0?1:0}/>\n  <Let name=\"hasBlocked\" value={blockedCount>=0?1:0}/>\n  <Let name=\"notEmpty\" value={hasWaiting&&waitingCount===0?0:1}/>\n  <Row>\n    <Icon name=\"check\" color={2}/>\n    <Badge color={hasWaiting?(waitingCount>0?2:5):4}>{hasWaiting?waitingCount+waitingSuffix:waitingLabel+\": \"+missingText}</Badge>\n    <Badge color={hasWaiting&&waitingCount===0?5:(hasBlocked?1:4)}>{hasWaiting&&waitingCount===0?clearBadge:(hasBlocked?unlockPrefix+blockedCount:blockedLabel+\": \"+missingText)}</Badge>\n  </Row>\n  <Grid>\n    <Metric label={waitingLabel} value={hasWaiting?waitingCount:missingText} color={hasWaiting?2:4}/>\n    <Metric label={blockedLabel} value={hasBlocked?blockedCount:missingText} color={4}/>\n    <Metric label={oldestLabel} value={oldestWait} color={5}/>\n  </Grid>\n  <Show when={notEmpty>0&&showLinks>0}>\n    <Table label={linksLabel} columns={linkColumns} rows={linkRows} filter/>\n  </Show>\n  <Show when={notEmpty>0&&showDetails>0}>\n    <Table label={backlogLabel} columns={backlogColumns} rows={backlogRows} filter/>\n  </Show>\n  <Show when={hasWaiting>0&&waitingCount===0}>\n    <Box>\n      <Text>{emptyNote}</Text>\n    </Box>\n  </Show>\n  <Fold label={noteFold}>\n    <Text>{noteBody}</Text>\n  </Fold>\n</UI>\n","workspace-dependency-map":"<UI title={heading}>\n  <Param name=\"heading\" value=\"依赖与影响图\"/>\n  <Param name=\"sharedBadge\" value=\"共享依赖计 1 次\"/>\n  <Param name=\"impactBadge\" value=\"移除前核实下游\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"uniqueLabel\" value=\"唯一依赖项\"/>\n  <Param name=\"uniqueCount\" value={-1}/>\n  <Param name=\"sharedLabel\" value=\"被共享依赖\"/>\n  <Param name=\"sharedCount\" value={-1}/>\n  <Param name=\"dedicatedLabel\" value=\"独立依赖\"/>\n  <Param name=\"impactedLabel\" value=\"受影响流程\"/>\n  <Param name=\"impactedCount\" value={-1}/>\n  <Param name=\"showLinks\" value={0}/>\n  <Param name=\"linksLabel\" value=\"已核实依赖路径（来源 → 受影响目标）\"/>\n  <Param name=\"linkColumns\" value=\"来源 → 目标|依赖关系与依据\"/>\n  <Param name=\"linkRows\" value=\"组件 A → 流程 B|未提供已核实链接\"/>\n  <Param name=\"showImpact\" value={0}/>\n  <Param name=\"impactLabel\" value=\"移除各组件时的影响说明\"/>\n  <Param name=\"impactColumns\" value=\"组件与使用数|移除后影响\"/>\n  <Param name=\"impactRows\" value=\"组件 A · 未知|未提供授权清单\"/>\n  <Param name=\"guardFold\" value=\"展开：去重口径与未知依赖提示\"/>\n  <Param name=\"dedupNote\" value=\"共享依赖在汇总中只计数一次，不按被引用次数累加；仅在提供已核实链接时列出有向依赖路径，两张表均可按名称实时筛选，互不按行号耦合。仅凭静态配置无法发现运行时动态调用，未核实链路保持未知。\"/>\n  <Let name=\"hasUnique\" value={uniqueCount>=0?1:0}/>\n  <Let name=\"hasShared\" value={sharedCount>=0?1:0}/>\n  <Let name=\"hasImpacted\" value={impactedCount>=0?1:0}/>\n  <Let name=\"validDedicated\" value={hasUnique&&hasShared&&sharedCount<=uniqueCount?1:0}/>\n  <Let name=\"dedicatedCount\" value={validDedicated?uniqueCount-sharedCount:0}/>\n  <Row>\n    <Icon name=\"server\" color={1}/>\n    <Badge color={1}>{sharedBadge}</Badge>\n    <Badge color={2}>{impactBadge}</Badge>\n  </Row>\n  <Grid>\n    <Metric label={uniqueLabel} value={hasUnique?uniqueCount:missingText} color={1}/>\n    <Metric label={sharedLabel} value={hasShared?sharedCount:missingText} color={2}/>\n    <Metric label={dedicatedLabel} value={validDedicated?dedicatedCount:missingText} color={5}/>\n    <Metric label={impactedLabel} value={hasImpacted?impactedCount:missingText} color={4}/>\n  </Grid>\n  <Show when={showLinks>0}>\n    <Table label={linksLabel} columns={linkColumns} rows={linkRows} filter/>\n  </Show>\n  <Show when={showImpact>0}>\n    <Table label={impactLabel} columns={impactColumns} rows={impactRows} filter/>\n  </Show>\n  <Fold label={guardFold}>\n    <Text>{dedupNote}</Text>\n  </Fold>\n</UI>\n","workspace-handoff-delays":"<UI title={heading}>\n  <Param name=\"heading\" value=\"交接等待分析\"/>\n  <Param name=\"waitSuffix\" value=\" 队列等待\"/>\n  <Param name=\"totalSuffix\" value=\" 端到端\"/>\n  <Param name=\"pendingBadge\" value=\"交接未完成 · 总耗时未知\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"draftMin\" value={-1}/>\n  <Param name=\"queueMin\" value={-1}/>\n  <Param name=\"reviewMin\" value={-1}/>\n  <Param name=\"confirmMin\" value={-1}/>\n  <Param name=\"meterLabel\" value=\"端到端耗时拆分：起草执行、队列等待（至接手）、实际评审与结果确认\"/>\n  <Param name=\"pendingNote\" value=\"存在待完成或缺失回执的阶段，端到端总耗时与队列等待占比保持未知；下方逐项标出已知与未知阶段。\"/>\n  <Param name=\"kDraft\" value=\"起草执行\"/>\n  <Param name=\"kQueue\" value=\"队列等待（至接手）\"/>\n  <Param name=\"kReview\" value=\"实际评审\"/>\n  <Param name=\"kConfirm\" value=\"结果确认\"/>\n  <Param name=\"showEvents\" value={0}/>\n  <Param name=\"eventsLabel\" value=\"交接节点时间记录\"/>\n  <Param name=\"eventColumns\" value=\"时间与阶段|事件与参与方\"/>\n  <Param name=\"eventRows\" value=\"时间 · 未知|未提供交接时间记录\"/>\n  <Param name=\"showSequence\" value={0}/>\n  <Param name=\"seqLabel\" value=\"交接请求与回执流转顺序\"/>\n  <Param name=\"seqNodes\" value=\"未提供角色 A|未提供角色 B\"/>\n  <Param name=\"seqEdges\" value=\"1>2:未知\"/>\n  <Param name=\"takeaway\" value=\"优先关注已核实的等待或阻塞环节；若存在待完成或缺失回执的阶段，端到端总耗时与队列等待占比保持未知，总耗时为 0 时省略无定义占比。\"/>\n  <Let name=\"hasDraft\" value={draftMin>=0?1:0}/>\n  <Let name=\"hasQueue\" value={queueMin>=0?1:0}/>\n  <Let name=\"hasReview\" value={reviewMin>=0?1:0}/>\n  <Let name=\"hasConfirm\" value={confirmMin>=0?1:0}/>\n  <Let name=\"knownPhases\" value={hasDraft+hasQueue+hasReview+hasConfirm}/>\n  <Let name=\"allKnown\" value={knownPhases===4?1:0}/>\n  <Let name=\"dVal\" value={hasDraft?draftMin:0}/>\n  <Let name=\"qVal\" value={hasQueue?queueMin:0}/>\n  <Let name=\"rVal\" value={hasReview?reviewMin:0}/>\n  <Let name=\"cVal\" value={hasConfirm?confirmMin:0}/>\n  <Let name=\"rawTotal\" value={dVal+qVal+rVal+cVal}/>\n  <Let name=\"hasShare\" value={allKnown&&rawTotal>0?1:0}/>\n  <Let name=\"totalMin\" value={rawTotal>0?rawTotal:1}/>\n  <Let name=\"waitPct\" value={hasShare?round(100*qVal/rawTotal):0}/>\n  <Row>\n    <Icon name=\"message\" color={allKnown?2:4}/>\n    <Badge color={allKnown?2:4}>{hasShare?qVal+\" min (\"+waitPct+\"%)\"+waitSuffix:(allKnown?qVal+\" min\"+waitSuffix:pendingBadge)}</Badge>\n    <Badge color={allKnown?1:4}>{allKnown?rawTotal+\" min\"+totalSuffix:(4-knownPhases)+\" / 4 \"+missingText}</Badge>\n  </Row>\n  <Show when={hasShare>0}>\n    <Legend>\n      <Key color={5} label={kDraft}/>\n      <Key color={2} label={kQueue}/>\n      <Key color={1} label={kReview}/>\n      <Key color={3} label={kConfirm}/>\n    </Legend>\n    <Diagram width={360} height={24} label={meterLabel}>\n      <Rect x={0} y={2} width={360*dVal/totalMin} height={20} color={5}/>\n      <Rect x={360*dVal/totalMin} y={2} width={360*qVal/totalMin} height={20} color={2}/>\n      <Rect x={360*(dVal+qVal)/totalMin} y={2} width={360*rVal/totalMin} height={20} color={1}/>\n      <Rect x={360*(dVal+qVal+rVal)/totalMin} y={2} width={360*cVal/totalMin} height={20} color={3}/>\n    </Diagram>\n  </Show>\n  <Show when={allKnown===0}>\n    <Box>\n      <Text>{pendingNote}</Text>\n    </Box>\n  </Show>\n  <Grid>\n    <Metric label={kDraft} value={hasDraft?draftMin+\" min\":missingText} color={hasDraft?5:4}/>\n    <Metric label={kQueue} value={hasQueue?queueMin+\" min\":missingText} color={hasQueue?2:4}/>\n    <Metric label={kReview} value={hasReview?reviewMin+\" min\":missingText} color={hasReview?1:4}/>\n    <Metric label={kConfirm} value={hasConfirm?confirmMin+\" min\":missingText} color={hasConfirm?3:4}/>\n  </Grid>\n  <Show when={hasShare>0}>\n    <Note>{kQueue+\": \"+qVal+\" / \"+rawTotal+\" min (\"+waitPct+\"%) · \"+kDraft+\": \"+dVal+\" min · \"+kReview+\": \"+rVal+\" min\"}</Note>\n  </Show>\n  <Show when={showEvents>0}>\n    <Table label={eventsLabel} columns={eventColumns} rows={eventRows}/>\n  </Show>\n  <Show when={showSequence>0}>\n    <Fold label={seqLabel}>\n      <Sequence label={seqLabel} nodes={seqNodes} edges={seqEdges}/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-permission-map":"<UI title={heading}>\n  <Param name=\"heading\" value=\"权限边界图\"/>\n  <Param name=\"riskBadge\" value=\"只读盘点 · 不改权限\"/>\n  <Param name=\"unverifiedSuffix\" value=\" 项权限未知\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"totalLabel\" value=\"已盘点操作\"/>\n  <Param name=\"grantedLabel\" value=\"已授予\"/>\n  <Param name=\"grantedCount\" value={-1}/>\n  <Param name=\"restrictedLabel\" value=\"受限或被拒\"/>\n  <Param name=\"restrictedCount\" value={-1}/>\n  <Param name=\"unverifiedLabel\" value=\"状态未知\"/>\n  <Param name=\"unverifiedCount\" value={-1}/>\n  <Param name=\"keyGranted\" value=\"已授予\"/>\n  <Param name=\"keyRequested\" value=\"受限或需审批\"/>\n  <Param name=\"keyHighRisk\" value=\"高风险操作\"/>\n  <Param name=\"keyUnverified\" value=\"未知（缺证据）\"/>\n  <Param name=\"showMatrix\" value={0}/>\n  <Param name=\"matrixLabel\" value=\"按 Agent 与操作区分请求权限、已授权限与未知权限\"/>\n  <Param name=\"matrixColumns\" value=\"Agent 与操作|请求与已授范围|状态\"/>\n  <Param name=\"matrixRows\" value=\"未提供清单|未知|未知\"/>\n  <Param name=\"showChecklist\" value={0}/>\n  <Param name=\"checkFold\" value=\"展开：权限核对清单（仅本地记录）\"/>\n  <Param name=\"checkItems\" value=\"确认外发沟通需要负责人批准|核实未知权限对应的实际配置|检查是否存在多余写入范围\"/>\n  <Param name=\"checkChecked\" value=\"none\"/>\n  <Param name=\"takeaway\" value=\"同时用文字标签和颜色区分已授予、受限、被拒与未知。本视图仅做只读盘点，勾选清单不会修改任何真实权限。\"/>\n  <Let name=\"hasG\" value={grantedCount>=0?1:0}/>\n  <Let name=\"hasR\" value={restrictedCount>=0?1:0}/>\n  <Let name=\"hasU\" value={unverifiedCount>=0?1:0}/>\n  <Let name=\"allCounts\" value={hasG&&hasR&&hasU?1:0}/>\n  <Let name=\"totalChecked\" value={allCounts?grantedCount+restrictedCount+unverifiedCount:0}/>\n  <Row>\n    <Icon name=\"terminal\" color={4}/>\n    <Badge color={4}>{riskBadge}</Badge>\n    <Show when={hasU>0}>\n      <Badge color={unverifiedCount>0?2:5}>{unverifiedCount+unverifiedSuffix}</Badge>\n    </Show>\n  </Row>\n  <Grid>\n    <Metric label={totalLabel} value={allCounts?totalChecked:missingText} color={5}/>\n    <Metric label={grantedLabel} value={hasG?grantedCount:missingText} color={1}/>\n    <Metric label={restrictedLabel} value={hasR?restrictedCount:missingText} color={2}/>\n    <Metric label={unverifiedLabel} value={hasU?unverifiedCount:missingText} color={4}/>\n  </Grid>\n  <Legend>\n    <Key color={1} label={keyGranted}/>\n    <Key color={2} label={keyRequested}/>\n    <Key color={4} label={keyHighRisk}/>\n    <Key mark=\"empty\" label={keyUnverified}/>\n  </Legend>\n  <Show when={showMatrix>0}>\n    <Table label={matrixLabel} columns={matrixColumns} rows={matrixRows} filter/>\n  </Show>\n  <Show when={showChecklist>0}>\n    <Fold label={checkFold}>\n      <Checklist label={checkFold} items={checkItems} checked={checkChecked}/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-resource-monitor":"<UI title={heading}>\n  <Param name=\"heading\" value=\"资源占用监控\"/>\n  <Param name=\"freeSuffix\" value=\" 剩余\"/>\n  <Param name=\"growthBadge\" value=\"趋势未知\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"otherGb\" value={-1}/>\n  <Param name=\"reposGb\" value={-1}/>\n  <Param name=\"cacheGb\" value={-1}/>\n  <Param name=\"freeGb\" value={-1}/>\n  <Param name=\"memUsedGb\" value={-1}/>\n  <Param name=\"memTotalGb\" value={-1}/>\n  <Param name=\"cpuPct\" value={-1}/>\n  <Param name=\"partialDiskNote\" value=\"部分或全部磁盘分区未实测，磁盘总容量与堆叠条保持未知；已测单项如下列示，不以局部之和冒充总容量。\"/>\n  <Param name=\"totalLabel\" value=\"磁盘总计\"/>\n  <Param name=\"kOther\" value=\"系统与其他\"/>\n  <Param name=\"kRepos\" value=\"代码仓库\"/>\n  <Param name=\"kCache\" value=\"共享缓存（计 1 次）\"/>\n  <Param name=\"kFree\" value=\"剩余空间\"/>\n  <Param name=\"memLabel\" value=\"内存占用\"/>\n  <Param name=\"cpuLabel\" value=\"CPU 均值（近 15 分钟）\"/>\n  <Param name=\"showBreakdown\" value={0}/>\n  <Param name=\"breakdownColumns\" value=\"类别|实测与归属|说明\"/>\n  <Param name=\"breakdownRows\" value=\"磁盘与进程|未知|未提供授权明细\"/>\n  <Param name=\"dedupFold\" value=\"展开：去重与归属核查说明\"/>\n  <Param name=\"dedupNote\" value=\"先查增长原因再决定清理。共享缓存只计一次，未归属进程单列展示；堆叠条按原始实测总和缩放，未实测的磁盘、内存或 CPU 保持未知。\"/>\n  <Let name=\"hasOther\" value={otherGb>=0?1:0}/>\n  <Let name=\"hasRepos\" value={reposGb>=0?1:0}/>\n  <Let name=\"hasCache\" value={cacheGb>=0?1:0}/>\n  <Let name=\"hasFree\" value={freeGb>=0?1:0}/>\n  <Let name=\"allDisk\" value={hasOther&&hasRepos&&hasCache&&hasFree?1:0}/>\n  <Let name=\"rawDisk\" value={allDisk?otherGb+reposGb+cacheGb+freeGb:0}/>\n  <Let name=\"roundedDisk\" value={round(100*rawDisk)/100}/>\n  <Let name=\"diskScale\" value={rawDisk>0?rawDisk:1}/>\n  <Let name=\"hasMem\" value={memUsedGb>=0&&memTotalGb>0&&memUsedGb<=memTotalGb?1:0}/>\n  <Let name=\"memDenom\" value={memTotalGb>0?memTotalGb:1}/>\n  <Let name=\"memPct\" value={hasMem?round(1000*memUsedGb/memDenom)/10:0}/>\n  <Let name=\"hasCpu\" value={cpuPct>=0&&cpuPct<=100?1:0}/>\n  <Let name=\"safeCpu\" value={hasCpu?cpuPct:0}/>\n  <Row>\n    <Icon name=\"desktop\" color={1}/>\n    <Badge color={hasFree?2:4}>{hasFree?freeGb+\" GB\"+freeSuffix:kFree+\": \"+missingText}</Badge>\n    <Badge color={5}>{growthBadge}</Badge>\n  </Row>\n  <Show when={allDisk>0&&rawDisk>0}>\n    <Legend>\n      <Key color={3} label={kOther}/>\n      <Key color={5} label={kRepos}/>\n      <Key color={2} label={kCache}/>\n      <Key color={1} label={kFree}/>\n    </Legend>\n    <Diagram width={360} height={24} label={totalLabel}>\n      <Rect x={0} y={2} width={360*(allDisk?otherGb:0)/diskScale} height={20} color={3}/>\n      <Rect x={360*(allDisk?otherGb:0)/diskScale} y={2} width={360*(allDisk?reposGb:0)/diskScale} height={20} color={5}/>\n      <Rect x={360*(allDisk?otherGb+reposGb:0)/diskScale} y={2} width={360*(allDisk?cacheGb:0)/diskScale} height={20} color={2}/>\n      <Rect x={360*(allDisk?otherGb+reposGb+cacheGb:0)/diskScale} y={2} width={360*(allDisk?freeGb:0)/diskScale} height={20} color={1}/>\n    </Diagram>\n  </Show>\n  <Show when={allDisk===0}>\n    <Box>\n      <Text>{partialDiskNote}</Text>\n    </Box>\n  </Show>\n  <Grid>\n    <Metric label={totalLabel} value={allDisk?(rawDisk>0&&roundedDisk===0?\"<0.01 GB\":roundedDisk+\" GB\"):missingText} color={allDisk?3:4}/>\n    <Metric label={kRepos} value={hasRepos?reposGb+\" GB\":missingText} color={hasRepos?5:4}/>\n    <Metric label={kCache} value={hasCache?cacheGb+\" GB\":missingText} color={hasCache?2:4}/>\n    <Metric label={kFree} value={hasFree?freeGb+\" GB\":missingText} color={hasFree?1:4}/>\n  </Grid>\n  <Note>{kOther+\": \"+(hasOther?otherGb+\" GB\":missingText)}</Note>\n  <Show when={hasMem>0}>\n    <Band label={memLabel} value={memPct} max={100} unit=\"%\" color={5} inline slim/>\n    <Note>{memLabel+\": \"+memUsedGb+\" / \"+memTotalGb+\" GB (\"+memPct+\"%)\"}</Note>\n  </Show>\n  <Show when={hasMem===0}>\n    <Note>{memLabel+\": \"+missingText}</Note>\n  </Show>\n  <Show when={hasCpu>0}>\n    <Band label={cpuLabel} value={safeCpu} max={100} unit=\"%\" color={2} inline slim/>\n  </Show>\n  <Show when={hasCpu===0}>\n    <Note>{cpuLabel+\": \"+missingText}</Note>\n  </Show>\n  <Show when={showBreakdown>0}>\n    <Table label={heading} columns={breakdownColumns} rows={breakdownRows} filter/>\n  </Show>\n  <Fold label={dedupFold}>\n    <Text>{dedupNote}</Text>\n  </Fold>\n</UI>\n","workspace-run-diff":"<UI title={heading}>\n  <Param name=\"heading\" value=\"上次成功对照\"/>\n  <Param name=\"diffSuffix\" value=\" 处差异 · 未推定因果\"/>\n  <Param name=\"noBaselineBadge\" value=\"无已核实基线 · 均未知\"/>\n  <Param name=\"missingSuffix\" value=\" 项缺失快照（未知）\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"checkedLabel\" value=\"核对维度\"/>\n  <Param name=\"changedLabel\" value=\"发现变化\"/>\n  <Param name=\"changedCount\" value={-1}/>\n  <Param name=\"unchangedLabel\" value=\"保持一致\"/>\n  <Param name=\"unchangedCount\" value={-1}/>\n  <Param name=\"missingLabel\" value=\"缺失记录\"/>\n  <Param name=\"missingCount\" value={-1}/>\n  <Param name=\"showComparison\" value={0}/>\n  <Param name=\"comparisonLabel\" value=\"已核实维度对照（仅列双侧均有快照的维度）\"/>\n  <Param name=\"comparisonColumns\" value=\"维度|上次成功运行|本次运行\"/>\n  <Param name=\"comparisonRows\" value=\"核对项|未知|未知\"/>\n  <Param name=\"noVerifiedNote\" value=\"尚无双侧快照均完整的维度，已省略一致/变化对照；缺失快照的维度单独标为未知。\"/>\n  <Param name=\"showMissing\" value={0}/>\n  <Param name=\"missingTableLabel\" value=\"缺少快照的维度（标为未知，不归为一致或变化）\"/>\n  <Param name=\"missingColumns\" value=\"维度与状态|证据缺口\"/>\n  <Param name=\"missingRows\" value=\"缺失维度 · 未知|未提供双侧快照\"/>\n  <Param name=\"nextFold\" value=\"展开：排查顺序建议（不推定直接原因）\"/>\n  <Param name=\"nextBody\" value=\"变化列表只记录观测差异，不能直接断定根因。先在保持其余配置不变的前提下复现问题，再逐项隔离验证。\"/>\n  <Param name=\"takeaway\" value=\"对照上次成功运行与本次运行；先做最小隔离验证，再改指令或权限。任何缺少快照的维度都单独标为未知，不计入一致或变化。\"/>\n  <Let name=\"hasChanged\" value={changedCount>=0?1:0}/>\n  <Let name=\"hasUnchanged\" value={unchangedCount>=0?1:0}/>\n  <Let name=\"hasMissing\" value={missingCount>=0?1:0}/>\n  <Let name=\"allCounts\" value={hasChanged&&hasUnchanged&&hasMissing?1:0}/>\n  <Let name=\"vChanged\" value={hasChanged?changedCount:0}/>\n  <Let name=\"vUnchanged\" value={hasUnchanged?unchangedCount:0}/>\n  <Let name=\"vMissing\" value={hasMissing?missingCount:0}/>\n  <Let name=\"knownVerified\" value={vChanged+vUnchanged}/>\n  <Let name=\"bothVerifiedKnown\" value={hasChanged&&hasUnchanged?1:0}/>\n  <Let name=\"confirmedNoBaseline\" value={bothVerifiedKnown&&knownVerified===0?1:0}/>\n  <Let name=\"allUnknown\" value={hasChanged===0&&hasUnchanged===0&&hasMissing===0?1:0}/>\n  <Let name=\"noBaseline\" value={(allUnknown>0&&showComparison<=0)||confirmedNoBaseline>0?1:0}/>\n  <Let name=\"checkedCount\" value={allCounts?knownVerified+vMissing:0}/>\n  <Row>\n    <Icon name=\"clock\" color={knownVerified>0||showComparison>0?1:4}/>\n    <Show when={noBaseline>0}>\n      <Badge color={4}>{noBaselineBadge}</Badge>\n    </Show>\n    <Show when={hasChanged>0&&confirmedNoBaseline===0}>\n      <Badge color={vChanged>0?2:1}>{vChanged+diffSuffix}</Badge>\n    </Show>\n    <Show when={hasChanged===0&&hasUnchanged>0}>\n      <Badge color={vUnchanged>0?5:4}>{unchangedLabel+\": \"+vUnchanged}</Badge>\n    </Show>\n    <Show when={hasChanged===0&&noBaseline===0}>\n      <Badge color={4}>{changedLabel+\": \"+missingText}</Badge>\n    </Show>\n    <Show when={hasUnchanged===0&&hasChanged>0}>\n      <Badge color={4}>{unchangedLabel+\": \"+missingText}</Badge>\n    </Show>\n    <Show when={hasMissing>0}>\n      <Badge color={vMissing>0?4:5}>{vMissing+missingSuffix}</Badge>\n    </Show>\n  </Row>\n  <Grid>\n    <Metric label={checkedLabel} value={allCounts?checkedCount:missingText} color={1}/>\n    <Metric label={changedLabel} value={hasChanged?vChanged:missingText} color={2}/>\n    <Metric label={unchangedLabel} value={hasUnchanged?vUnchanged:missingText} color={5}/>\n    <Metric label={missingLabel} value={hasMissing?vMissing:missingText} color={4}/>\n  </Grid>\n  <Show when={showComparison>0&&confirmedNoBaseline===0}>\n    <Comparison label={comparisonLabel} columns={comparisonColumns} rows={comparisonRows}/>\n  </Show>\n  <Show when={noBaseline>0}>\n    <Box>\n      <Text>{noVerifiedNote}</Text>\n    </Box>\n  </Show>\n  <Show when={showMissing>0&&(hasMissing===0||vMissing>0)}>\n    <Table label={missingTableLabel} columns={missingColumns} rows={missingRows}/>\n  </Show>\n  <Fold label={nextFold}>\n    <Text>{nextBody}</Text>\n  </Fold>\n  <Text>{takeaway}</Text>\n</UI>\n","workspace-work-history":"<UI title={heading}>\n  <Param name=\"heading\" value=\"工作历史分布\"/>\n  <Param name=\"periodBadge\" value=\"统计周期：未知\"/>\n  <Param name=\"reworkSuffix\" value=\" 返工\"/>\n  <Param name=\"missingText\" value=\"未知\"/>\n  <Param name=\"buildHours\" value={-1}/>\n  <Param name=\"verifyHours\" value={-1}/>\n  <Param name=\"reviewHours\" value={-1}/>\n  <Param name=\"reworkHours\" value={-1}/>\n  <Param name=\"coveragePct\" value={-1}/>\n  <Param name=\"totalLabel\" value=\"已记录工时\"/>\n  <Param name=\"coverageLabel\" value=\"一次通过覆盖\"/>\n  <Param name=\"reworkMetricLabel\" value=\"返工耗时\"/>\n  <Param name=\"reworkShareLabel\" value=\"返工占比\"/>\n  <Param name=\"buildLabel\" value=\"功能实现与修改\"/>\n  <Param name=\"verifyLabel\" value=\"测试与回归验证\"/>\n  <Param name=\"reviewLabel\" value=\"评审与协作对齐\"/>\n  <Param name=\"reworkLabel\" value=\"返工与重试\"/>\n  <Param name=\"showHistory\" value={0}/>\n  <Param name=\"historyColumns\" value=\"时段与耗时|活动与说明\"/>\n  <Param name=\"historyRows\" value=\"时段 · 未知|未提供活动明细\"/>\n  <Param name=\"reworkRow\" value={0}/>\n  <Param name=\"methodFold\" value=\"展开：覆盖与返工统计口径\"/>\n  <Param name=\"methodNote\" value=\"各占比按未舍入的四类实测工时总和计算，仅在展示总工时时保留两位小数；总工时为 0 时占比无定义并省略分布条，无时间戳的离线排查保持未知。\"/>\n  <Let name=\"hasBuild\" value={buildHours>=0?1:0}/>\n  <Let name=\"hasVerify\" value={verifyHours>=0?1:0}/>\n  <Let name=\"hasReview\" value={reviewHours>=0?1:0}/>\n  <Let name=\"hasRework\" value={reworkHours>=0?1:0}/>\n  <Let name=\"allHours\" value={hasBuild&&hasVerify&&hasReview&&hasRework?1:0}/>\n  <Let name=\"rawSum\" value={allHours?buildHours+verifyHours+reviewHours+reworkHours:0}/>\n  <Let name=\"hasShare\" value={allHours&&rawSum>0?1:0}/>\n  <Let name=\"roundedSum\" value={round(100*rawSum)/100}/>\n  <Let name=\"roundedRework\" value={hasRework?round(100*reworkHours)/100:0}/>\n  <Let name=\"safeDenom\" value={rawSum>0?rawSum:1}/>\n  <Let name=\"buildPct\" value={hasShare?round(1000*buildHours/safeDenom)/10:0}/>\n  <Let name=\"verifyPct\" value={hasShare?round(1000*verifyHours/safeDenom)/10:0}/>\n  <Let name=\"reviewPct\" value={hasShare?round(1000*reviewHours/safeDenom)/10:0}/>\n  <Let name=\"reworkBarPct\" value={hasShare?round(1000*reworkHours/safeDenom)/10:0}/>\n  <Let name=\"reworkPct\" value={hasShare?round(100*reworkHours/safeDenom):0}/>\n  <Let name=\"hasCoverage\" value={coveragePct>=0&&coveragePct<=100?1:0}/>\n  <Row>\n    <Icon name=\"clock\" color={1}/>\n    <Badge color={1}>{periodBadge}</Badge>\n    <Show when={hasShare>0}>\n      <Badge color={2}>{reworkPct+\"%\"+reworkSuffix}</Badge>\n    </Show>\n    <Show when={allHours===0}>\n      <Badge color={4}>{reworkShareLabel+\": \"+missingText}</Badge>\n    </Show>\n  </Row>\n  <Grid>\n    <Metric label={totalLabel} value={allHours?(rawSum>0&&roundedSum===0?\"<0.01 h\":roundedSum+\" h\"):missingText} color={allHours?1:4}/>\n    <Metric label={coverageLabel} value={hasCoverage?coveragePct+\"%\":missingText} color={hasCoverage?5:4}/>\n    <Metric label={reworkMetricLabel} value={hasRework?(reworkHours>0&&roundedRework===0?\"<0.01 h\":roundedRework+\" h\"):missingText} color={hasRework?2:4}/>\n    <Metric label={reworkShareLabel} value={hasShare?reworkPct+\"%\":(allHours?\"—\":missingText)} color={4}/>\n  </Grid>\n  <Show when={hasShare>0}>\n    <Band label={buildLabel} value={buildPct} max={100} unit=\"%\" color={1} inline slim/>\n    <Band label={verifyLabel} value={verifyPct} max={100} unit=\"%\" color={5} inline slim/>\n    <Band label={reviewLabel} value={reviewPct} max={100} unit=\"%\" color={3} inline slim/>\n    <Band label={reworkLabel} value={reworkBarPct} max={100} unit=\"%\" color={2} inline slim/>\n  </Show>\n  <Show when={allHours===0}>\n    <Box>\n      <Text>{methodNote}</Text>\n    </Box>\n  </Show>\n  <Show when={showHistory>0}>\n    <Table label={heading} columns={historyColumns} rows={historyRows} active={reworkRow} filter/>\n  </Show>\n  <Fold label={methodFold}>\n    <Text>{methodNote}</Text>\n  </Fold>\n</UI>\n","workspace-workflow-hierarchy":"<UI title={heading}>\n  <Param name=\"heading\" value=\"协作层级与交接\"/>\n  <Param name=\"gapBadge\" value=\"状态未知\"/>\n  <Param name=\"noLinksNote\" value=\"未提供已核实的汇报或审批链接回执，因此不列出汇报与审批路径，也不按顺序、名称或邻接关系推断上下级。\"/>\n  <Param name=\"showTopology\" value={0}/>\n  <Param name=\"topologyLabel\" value=\"已核实汇报、委派与审批路径（仅列有证据的有向链接）\"/>\n  <Param name=\"topologyColumns\" value=\"发起方 → 接收方|关系与证据\"/>\n  <Param name=\"topologyRows\" value=\"未提供角色 A → 未提供角色 B|未知\"/>\n  <Param name=\"showRoles\" value={0}/>\n  <Param name=\"rolesLabel\" value=\"已观测角色与关系证据（无核实链接时不推断组织层级）\"/>\n  <Param name=\"roleColumns\" value=\"角色|职责范围|关系证据\"/>\n  <Param name=\"roleRows\" value=\"未提供角色|未知|未提供关系回执\"/>\n  <Param name=\"showLanes\" value={0}/>\n  <Param name=\"lanesLabel\" value=\"三重视角步骤对照\"/>\n  <Param name=\"laneColumns\" value=\"视角|起草与检查|审批与发布\"/>\n  <Param name=\"laneRows\" value=\"负责人意图|未知|未知;Agent 理解|未知|未知;执行记录|未知|未知\"/>\n  <Param name=\"showDiff\" value={0}/>\n  <Param name=\"diffLabel\" value=\"意图与实际偏差对照\"/>\n  <Param name=\"diffColumns\" value=\"环节|负责人意图|实际或理解\"/>\n  <Param name=\"diffRows\" value=\"审批与交付|未知|未知\"/>\n  <Param name=\"showSequence\" value={0}/>\n  <Param name=\"handoffFold\" value=\"展开：查看交接与审批时序\"/>\n  <Param name=\"handoffNodes\" value=\"未提供角色 A|未提供角色 B\"/>\n  <Param name=\"handoffEdges\" value=\"1>2:未知\"/>\n  <Param name=\"takeaway\" value=\"仅依据授权工作区记录呈现角色与已核实关系；审批权与协调职责分开，缺少审批、汇报或交接回执时保持未知且不臆断组织层级。\"/>\n  <Let name=\"hasEvidence\" value={showRoles>0||showLanes>0||showDiff>0||showSequence>0?1:0}/>\n  <Let name=\"hasDetails\" value={showLanes>0||showDiff>0||showSequence>0?1:0}/>\n  <Row>\n    <Icon name=\"layers\" color={1}/>\n    <Badge color={2}>{gapBadge}</Badge>\n  </Row>\n  <Show when={showTopology>0}>\n    <Table label={topologyLabel} columns={topologyColumns} rows={topologyRows} filter/>\n  </Show>\n  <Show when={showRoles>0}>\n    <Table label={rolesLabel} columns={roleColumns} rows={roleRows}/>\n  </Show>\n  <Show when={showTopology<=0&&hasEvidence>0}>\n    <Note>{noLinksNote}</Note>\n  </Show>\n  <Show when={showTopology<=0&&hasEvidence===0}>\n    <Box>\n      <Text>{noLinksNote}</Text>\n    </Box>\n  </Show>\n  <Show when={(showTopology>0||showRoles>0)&&hasDetails>0}>\n    <Divider/>\n  </Show>\n  <Show when={showLanes>0}>\n    <Table label={lanesLabel} columns={laneColumns} rows={laneRows}/>\n  </Show>\n  <Show when={showDiff>0}>\n    <Comparison label={diffLabel} columns={diffColumns} rows={diffRows}/>\n  </Show>\n  <Show when={showSequence>0}>\n    <Fold label={handoffFold}>\n      <Sequence label={handoffFold} nodes={handoffNodes} edges={handoffEdges}/>\n    </Fold>\n  </Show>\n  <Text>{takeaway}</Text>\n</UI>\n"}
const basicSource=id=>Object.hasOwn(templates,id)?templates[id]:undefined
const parser = acorn.Parser.extend(jsx())
const textTags=['Text','Heading','Note','Badge']
const icons=['desktop','terminal','server','cloud','phone','message','memory','check','clock','layers']
const tags = {
  TaskTracker:'scope updated items bots mode pageSize total search labels footnote',
  Checklist:'label items checked',Tabs:'label options panels initial',Comparison:'label columns rows delta',
  Graph:'label nodes edges active',Sequence:'label nodes edges active',Table:'label columns rows active filter',
  Toggle:'bind label',Bar:'label points color stack when',Area:'label points y color when',
  Plane:'bindX bindY label color',Use:'',Row:'',Stack:'',Heading:'',Note:'',Badge:'color',Divider:'',Icon:'name color',Image:'src label',
  Stars:'label value color',Steps:'done',Network:'layout label',Layer:'',Node:'label detail note color',
  Matrix:'label pattern layers',
  UI:'title source', State:'name initial', Let:'name value', Grid:'', Box:'', Fold:'label', Show:'when',
  Text:'', Math:'', Term:'', Sup:'', Frac:'', Metric:'label value unit color',
  Slider:'bind label min max step unit play ticks', Choice:'bind label options', Button:'bind value label', Reset:'label',
  Band:'label value max start bind cells unit color percent inline slim rating fraction', Flow:'from to via steps active color',
  Legend:'', Key:'label mark color opacity',
  Plot:'xMin xMax yMin yMax xLabel yLabel logY bind', Curve:'label y color when', Series:'label points color when',
  Diagram:'width height label bindX bindY', Line:'x1 y1 x2 y2 color opacity stroke', Dot:'x y r color opacity anchor',
  Rect:'x y width height color opacity anchor', Label:'x y text color opacity size',Trace:'x y color opacity stroke',
  Arc:'from to rise color opacity stroke'
}
const shapes = ['Line','Dot','Rect','Label','Trace','Arc']
const leaves = ['TaskTracker','Checklist','Comparison','Graph','Sequence','Table','Toggle','Area','Bar','Plane','Divider','Icon','Image','Stars','Node','Matrix','Slider','Choice','Button','Reset','Metric','Band','Flow','Key',...shapes,'Curve','Series','State','Let']
const special = {Area:['Plot'],Bar:['Plot'],Layer:['Network'],Node:['Network','Layer'],State:['UI'],Let:['UI'],Curve:['Plot'],Series:['Plot'],Term:['Frac','Sup'],Key:['Legend']}
const mathTags = ['Math','Term','Sup','Frac']
const required = {
  TaskTracker:'scope updated items',
  Checklist:'label items',Tabs:'label options',Comparison:'label columns rows',
  Graph:'nodes edges label',Sequence:'nodes edges label',Table:'label columns rows',Toggle:'bind label',Bar:'label points',Area:'label',
  Plane:'bindX bindY label',Image:'src label',Icon:'name',Stars:'label value',Network:'layout label',Node:'label',Matrix:'label pattern',
  UI:'title', State:'name initial',Let:'name value',Show:'when',Fold:'label',Metric:'label value',
  Band:'label value max',Key:'label',
  Slider:'label bind min max', Choice:'bind label options',Button:'bind value label',
  Plot:'xMin xMax yMin yMax',Curve:'label y',Series:'label points',Diagram:'width height label',
  Line:'x1 y1 x2 y2', Dot:'x y r', Rect:'x y width height',Label:'x y text', Trace:'x y', Arc:'from to rise'
}


function expression(ast, names, budget, depth = 0) {
  if (depth > 24 || --budget.left < 0) throw Error('Expression limit exceeded')
  const next = node => expression(node, names, budget, depth+1)
  const {type,operator:op} = ast
  if (type === 'Literal' && (typeof ast.value === 'string' || Number.isFinite(ast.value))) return ast.value
  if (type==='Identifier' && budget.values && Object.hasOwn(budget.values,ast.name)) return budget.values[ast.name]
  if (type === 'Identifier' && names.has(ast.name)) return ['get',ast.name]
  if (type === 'UnaryExpression' && ['-','+','!'].includes(op)) return ['u'+op,next(ast.argument)]
  if (['BinaryExpression','LogicalExpression'].includes(type) &&
      ['+','-','*','/','%','**','<','>','<=','>=','===','!==','&&','||'].includes(op))
    return [op,next(ast.left),next(ast.right)]
  if (type === 'ConditionalExpression') return ['?',next(ast.test),next(ast.consequent),next(ast.alternate)]
  if (type === 'CallExpression' && ast.callee.type === 'Identifier' &&
      Object.hasOwn(arity,ast.callee.name) && ast.arguments.length === arity[ast.callee.name])
    return ['fn',ast.callee.name,...ast.arguments.map(next)]
  throw Error('Unsupported expression or unknown variable: '+(ast.name ?? op ?? type))
}
function evaluate(tree,state,text=false) {
  if (!Array.isArray(tree)) return tree
  const [op,a,b,c] = tree
  if (op === 'get') return state[a]
  const read = x => evaluate(x,state,text)
  const num = x => typeof x === 'number' && Number.isFinite(x) ? x : NaN
  if (op === 'fn') {
    const args = tree.slice(2).map(x=>num(read(x)))
    return args.every(Number.isFinite) ? num(Math[a](...args)) : NaN
  }
  const l = read(a)
  if (Number.isNaN(l)) return NaN
  if (op === '?') return read(l ? b : c)
  if (op === 'u!') return Number(!l)
  if (op === 'u-') return -num(l)
  if (op === 'u+') return num(l)
  if (op === '&&') return l ? read(b) : l
  if (op === '||') return l || read(b)
  const r = read(b)
  if (text && op==='+' && (typeof l==='string' || typeof r==='string')) {
    if (![l,r].every(v=>typeof v==='string' || Number.isFinite(v))) return NaN
    const label=l+r
    return label.length<=512 ? label : NaN
  }
  if (!Number.isFinite(l) || !Number.isFinite(r)) return NaN
  switch (op) {
    case '+': return num(l+r)
    case '-': return num(l-r)
    case '*': return num(l*r)
    case '/': return num(l/r)
    case '%': return num(l%r)
    case '**': return num(l**r)
    case '===': return Number(l===r)
    case '!==': return Number(l!==r)
    case '<': return Number(l<r)
    case '<=': return Number(l<=r)
    case '>': return Number(l>r)
    case '>=': return Number(l>=r)
    default: throw Error('Unknown operation')
  }
}
function compile(source,params={},embedded=false,localize,inputs={},trackerPreferences) {
  if (new TextEncoder().encode(source).length>128*1024) throw Error('JSX exceeds 128 KiB')
  const program = parser.parse(source,{ecmaVersion:2022,locations:true})
  const root = program.body[0]?.expression
  if (program.body.length!==1 || root?.openingElement?.name.name!=='UI') throw Error('Expected one <UI> root')
  localize?.(root)
  const initial = {pi:Math.PI,e:Math.E}
  const names = new Set(Object.keys(initial))
  const derived = []
  const controls = Object.create(null)
  const bindings = []
  if (!params || typeof params!=='object' || Array.isArray(params)) throw Error('Expected a parameter object')
  const defaults=Object.create(null), values=Object.create(null)
  const budget = {left:4096,values}
  let count = 0, points = 0, uses=0
  // Keep general Param strings capped at 512 chars; allow larger bounded strings
  // only when a Param feeds TaskTracker.items or TaskTracker.bots exclusively.
  const paramUses=new Map()
  const markUse=(id,slot)=>{
    let set=paramUses.get(id)
    if(!set){set=new Set();paramUses.set(id,set)}
    set.add(slot)
  }
  const walkExpr=ast=>{
    if(!ast||typeof ast!=='object')return
    if(ast.type==='Identifier')markUse(ast.name,'other')
    else for(const [k,v] of Object.entries(ast)){
      if(k==='loc'||k==='start'||k==='end')continue
      if(Array.isArray(v))for(const item of v)walkExpr(item)
      else if(v&&typeof v==='object')walkExpr(v)
    }
  }
  const scanNode=(el,isRoot=false)=>{
    if(!el||el.type!=='JSXElement')return
    const tag=el.openingElement?.name?.name
    if(!isRoot && tag==='Param')return
    for(const attr of el.openingElement?.attributes??[]){
      const key=attr.name?.name
      const exprAst=attr.value?.expression
      if(tag==='TaskTracker' && (key==='items'||key==='bots') && exprAst?.type==='Identifier'){
        markUse(exprAst.name,'TaskTracker.'+key)
      }else if(exprAst){
        walkExpr(exprAst)
      }
    }
    for(const child of el.children??[]){
      if(child.type==='JSXElement')scanNode(child,false)
      else if(child.type==='JSXExpressionContainer')walkExpr(child.expression)
    }
  }
  scanNode(root,true)
  const paramLimit=key=>{
    const set=paramUses.get(key)
    if(set?.size===1 && set.has('TaskTracker.items'))return 36864
    if(set?.size===1 && set.has('TaskTracker.bots'))return 4096
    return 512
  }
  // Resolve template inputs as literal data, never by rewriting source text.
  for (const el of root.children) {
    if(el.openingElement?.name.name!=='Param') continue
    const attrs=el.openingElement.attributes
    const key=attrs.find(a=>a.name?.name==='name')?.value?.value
    const v=attrs.find(a=>a.name?.name==='value')?.value
    if (!el.openingElement.selfClosing || attrs.length!==2 || typeof key!=='string' ||
        !/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(key) || names.has(key) || ['x','i'].includes(key) ||
        key in arity || !v || Object.keys(defaults).length>=24) throw Error('Invalid or duplicate Param')
    const sample=evaluate(expression(v.expression??v,new Set(),{left:32}),{})
    const value=Object.hasOwn(params,key)?params[key]:sample
    const limit=paramLimit(key)
    if (typeof value!==typeof sample || ![sample,value].every(n=>typeof n==='string'?
      n.trim() && n.length<=limit : Number.isFinite(n) && Math.abs(n)<=1e100)) throw Error('Invalid parameter '+key)
    names.add(key)
    defaults[key]=sample
    if(Object.hasOwn(inputs,key)){
      if(typeof sample!=='number')throw Error('Dynamic Use requires a numeric parameter: '+key)
      initial[key]=sample
    }else values[key]=value
  }
  for(const key of Object.keys(params)) if(!Object.hasOwn(defaults,key)) throw Error('Unknown parameter '+key)

  for(const key of Object.keys(inputs)) if(!Object.hasOwn(defaults,key)) throw Error('Unknown dynamic parameter '+key)
  function node(el,parent,depth) {
    const tag = el.openingElement?.name.name
    const fail = message => { throw Error('Line '+el.loc.start.line+' <'+tag+'> '+message) }
    count+=['Trace','Curve','Area'].includes(tag)?16:1
    if (count>400 || depth>16) fail('UI too complex')
    if (!Object.hasOwn(tags,tag) || (tag==='UI' && parent)) fail('Unsupported component. Allowed: '+Object.keys(tags).join(', '))
    if (Object.hasOwn(special,tag) && !special[tag].includes(parent)) fail('Invalid parent. Allowed parents: '+special[tag].join(', '))
    if (shapes.includes(tag) !== (parent==='Diagram')) fail('Use drawing elements inside Diagram. Allowed children: '+shapes.join(', '))
    if (parent==='Plot' && !['Curve','Series','Bar','Area'].includes(tag)) fail('Expected Curve, Series, Bar or Area')
    if (parent==='Legend' && tag!=='Key') fail('Expected Key')
    if (parent==='Layer' && tag!=='Node') fail('Expected Node')
    if (parent==='Network' && !['Layer','Node'].includes(tag)) fail('Expected Layer or Node')
    if (mathTags.includes(parent) && !['Term','Sup','Frac'].includes(tag)) fail('Invalid math element')
    if (['Sup','Frac'].includes(tag) && !mathTags.includes(parent)) fail('Expected Math parent')
    const p = Object.create(null)
    if (tag==='Use') {
      if(embedded || !el.openingElement.selfClosing || ++uses>16) fail('Use up to 16 direct basic references')
      const links=Object.create(null)
      const dynamic=t=>Array.isArray(t) && (t[0]==='get' || t.some(dynamic))
      for(const attr of el.openingElement.attributes) {
        const key=attr.name?.name
        if(!key || Object.hasOwn(p,key) || Object.hasOwn(links,key) || !attr.value) fail('Invalid component input')
        const tree=expression(attr.value.expression??attr.value,names,budget)
        if(dynamic(tree))links[key]=tree
        else p[key]=evaluate(tree,{})
      }
      const {id,...args}=p
      if(typeof id!=='string'||/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id)||!/^[a-z][a-z0-9-]{0,47}$/.test(id)) fail('Invalid basic id')
      let template
      try { template=basicSource(id) } catch { fail('Unknown basic component') }
      if(typeof template!=='string') fail('Unknown basic component')
      const page=compile(template,args,true,localize,links,trackerPreferences)
      return {tag,page,links}
    }
    const allowed = tags[tag].split(' ')
    const expr = (ast,curve=false) => {
      try { return expression(ast,curve?new Set([...names,'x']):names,budget) }
      catch (err) { fail(err.message) }
    }
    for (const attr of el.openingElement.attributes) {
      const key = attr.name?.name
      if (!allowed.includes(key) || Object.hasOwn(p,key)) fail('Unexpected or duplicate attribute '+key+'. Allowed attributes: '+(tags[tag]||'(none)'))
      const ast = attr.value?.expression ?? attr.value
      if (key==='anchor' || (tag==='Arc' && (key==='from' || key==='to'))) {
        if (!ast) fail('Missing '+key)
        const id=evaluate(expression(ast,new Set(),budget),{})
        if (!(Number.isSafeInteger(id) || (typeof id==='string' && id.trim() && id.length<=64))) fail('Invalid anchor')
        p[key]=String(id)
      } else if (key==='points') {
        if (ast?.type!=='ArrayExpression' || ast.elements.length<2 || (points+=ast.elements.length)>2500) fail('Expected 2–2500 data pairs')
        p.points = ast.elements.map(pair=>{
          if (pair?.type!=='ArrayExpression' || pair.elements.length!==2) fail('Expected [x,y]')
          return pair.elements.map(n=>{
            if(!n) fail('Missing value')
            const value = evaluate(expression(n,new Set(),budget),{})
            if (!Number.isFinite(value)) fail('Non-finite point')
            return value
          })
        })
      } else if (['scope','updated','bots','mode','labels','footnote','items','checked','panels','nodes','edges','columns','rows','pattern','src','layout','note','detail','rating','title','source','name','bind','bindX','bindY','label','unit','options','xLabel','yLabel','from','to','via','steps','mark'].includes(key)) {
        const text=ast?.type==='Literal'?ast.value:ast?.type==='Identifier' && values[ast.name]
        if (typeof text!=='string' || !text.trim()) fail('Expected text for '+key)
        p[key] = text
      } else if (['search','delta','stack','filter','inline','slim','fraction','ticks','play','logY','percent'].includes(key)) {
        if (ast) fail('Use bare '+key)
        p[key] = true
      } else {
        if (!ast) fail('Missing '+key)
        if (tag==='Key' || ['pageSize','total','layers','min','max','step','initial','xMin','xMax','yMin','yMax','cells'].includes(key) ||
            (tag==='Diagram' && ['width','height'].includes(key))) {
          const num = evaluate(expression(ast,new Set(),budget),{})
          if (!Number.isFinite(num) || Math.abs(num)>1e100) fail('Invalid constant '+key+'. Use a literal or static Param, not State.')
          p[key] = num
        } else {
          const tree = expr(ast,(['Curve','Area'].includes(tag) && key==='y') || (tag==='Trace' && ['x','y'].includes(key)))
          if (typeof tree==='string' && !['text','value'].includes(key)) fail('Use a numeric expression for '+key)
          p[key] = tree
        }
      }
    }
    for (const key of required[tag]?.split(' ') ?? []) if (!Object.hasOwn(p,key)) fail('Missing '+key)
    if(tag==='Area' && (p.points!==undefined)===(p.y!==undefined))fail('Provide either points or y for Area')
    if(tag==='TaskTracker'){
      const parseRecords=(text,rowSep)=>{
        const rows=[]; let row=[],cur='',esc=false
        for(const ch of text){
          if(esc){
            cur+=(ch==='\\'||ch==='|'||(rowSep&&ch===rowSep))?ch:'\\'+ch
            esc=false
          }else if(ch==='\\'){
            esc=true
          }else if(ch==='|'){
            row.push(cur);cur=''
          }else if(rowSep&&ch===rowSep){
            row.push(cur);rows.push(row);row=[];cur=''
          }else{
            cur+=ch
          }
        }
        if(esc)cur+='\\'
        row.push(cur);rows.push(row)
        return rows
      }
      const statuses=['needs_you','in_progress','waiting','planned','done','canceled']
      p.key='$'+count
      p.mode??=p.bots!==undefined?'team':'single'
      if(!['single','team'].includes(p.mode))fail('Expected mode single or team')
      const trackerKey=p.mode==='team'?'teamTaskTracker':'singleTaskTracker'
      const preference=trackerPreferences?.[trackerKey]
      if(preference===false || preference===null){
        const label=p.mode==='team'?'Team task tracker':'Single task tracker'
        try{fail(label+(preference===false?' is disabled. ':' preferences need repair. ')+
          'Open Intelligent UI settings or use a plain list.')}
        catch(error){error.code='TRACKER_PREFERENCE';throw error}
      }
      p.pageSize??=7
      if(!Number.isInteger(p.pageSize)||p.pageSize<1||p.pageSize>50)fail('Expected pageSize integer 1–50')
      if(p.items.length>36864)fail('Task items exceed 36864 characters. Narrow the scope or split snapshots.')
      if(p.bots!==undefined && p.bots.length>4096)fail('Bot list exceeds 4096 characters.')
      if(p.labels!==undefined){
        p.labels=parseRecords(p.labels,'')[0].map(v=>v.trim())
        if(p.labels.length!==6||p.labels.some(v=>!v))fail('Expected 6 non-empty status labels separated by |')
      }
      const seen=new Set()
      if(p.items.trim()==='none'){
        p.tasks=[]
      }else{
        const rows=parseRecords(p.items,';')
        if(rows.length>200)fail('Expected up to 200 tasks (got '+rows.length+'). Narrow the scope or split snapshots.')
        p.tasks=rows.map(rawCells=>{
          const cells=rawCells.map(v=>v.trim())
          if(cells.length===1&&!cells[0])fail('Empty task row')
          if(cells.length<3||cells.length>9)fail('Expected 3–9 fields per task')
          const [rawId,status,title,outcome='',owner='',ref='',next='',evidence='',workersRaw='']=cells
          const id=rawId.replace(/^#/,'').trim()
          if(!id||id.length>16||/[\x00-\x1f\x7f]/.test(id))fail('Invalid task id: '+rawId)
          if(seen.has(id.toLowerCase()))fail('Duplicate task #'+id)
          seen.add(id.toLowerCase())
          if(!statuses.includes(status))fail('Invalid status '+status+'. Allowed: '+statuses.join(', '))
          if(!title)fail('Missing task title for #'+id)
          let workers=0
          if(workersRaw!==''){
            if(!/^\d+$/.test(workersRaw)||Number(workersRaw)>99)fail('Expected workers 0–99 for #'+id)
            workers=Number(workersRaw)
          }
          return {id,s:status,t:title,o:outcome,b:owner,r:ref,n:next,e:evidence,w:workers}
        })
      }
      if(p.total!==undefined){
        if(!Number.isInteger(p.total)||p.total<p.tasks.length||p.total>100000)fail('Expected total integer >= listed tasks ('+p.tasks.length+') and <= 100000')
      }
      p.roster=[]
      const botCanonical=new Map()
      if(p.bots!==undefined && p.bots.trim()!=='none'){
        const list=parseRecords(p.bots,';')
        if(list.length>64)fail('Expected up to 64 bots (got '+list.length+').')
        for(const rawParts of list){
          const parts=rawParts.map(v=>v.trim())
          if(parts.length===1&&!parts[0])fail('Empty bot entry')
          if(parts.length>2||!parts[0])fail('Invalid bot entry')
          const [name,flag='']=parts
          if(flag && !['active','paused'].includes(flag))fail('Invalid bot state: '+flag)
          const lower=name.toLowerCase()
          if(botCanonical.has(lower))fail('Duplicate bot: '+name)
          botCanonical.set(lower,name)
          p.roster.push({name,paused:flag==='paused'})
        }
      }
      for(const task of p.tasks){
        if(!task.b)continue
        const lower=task.b.toLowerCase()
        if(botCanonical.has(lower)){
          task.b=botCanonical.get(lower)
        }else{
          botCanonical.set(lower,task.b)
          if(p.mode==='team'){
            if(p.roster.length>=64)fail('Expected up to 64 bots including task owners.')
            p.roster.push({name:task.b,paused:false})
          }
        }
      }
      delete p.items
      delete p.bots
      initial[p.key+'s']='all'
      initial[p.key+'b']=-1
      initial[p.key+'q']=''
      initial[p.key+'p']=0
      initial[p.key+'v']='items'
      initial[p.key+'o']=''
      points+=p.tasks.length*4+p.roster.length
      if(points>2500)fail('Too many tasks or cells')
    }
    if(['Graph','Sequence','Table','Comparison','Tabs','Checklist'].includes(tag)){
      const split=(text,sep,min,max)=>{
        const items=text.split(sep).map(v=>v.trim())
        if(items.length<min || items.length>max || items.some(v=>!v))fail('Expected '+min+'–'+max+' nonempty items separated by '+sep)
        return items
      }
      if(['Checklist','Tabs','Comparison'].includes(tag)) p.key='$'+count
      if(tag==='Checklist'){
        p.items=split(p.items,'|',1,80)
        const bits=p.checked && p.checked!=='none'?p.checked:'0'.repeat(p.items.length)
        if(bits.length!==p.items.length || /[^01]/.test(bits))fail('Use one 0 or 1 per item')
        initial[p.key+'pending']=false
        initial[p.key]=bits
        points+=bits.length
      }else if(tag==='Tabs'){
        p.options=split(p.options,'|',2,12)
        p.initial??=0
        if(!Number.isInteger(p.initial)||p.initial<0||p.initial>=p.options.length)fail('Invalid initial tab index')
        if(p.panels)p.panels=split(p.panels,';',p.options.length,p.options.length)
        initial[p.key]=p.initial
      }else if(tag==='Table' || tag==='Comparison'){
        if(tag==='Comparison')initial[p.key]=false
        p.columns=tag==='Comparison'?split(p.columns,'|',3,3):split(p.columns,'|',1,10)
        p.rows=split(p.rows,';',1,80).map(row=>split(row,'|',p.columns.length,p.columns.length))
        points+=p.rows.length*p.columns.length
      }else{
        p.nodes=split(p.nodes,'|',2,12)
        p.edges=split(p.edges,';',1,32).map(edge=>{
          const match=/^(\d+)\s*>\s*(\d+)(?::(.+))?$/.exec(edge)
          if(!match || [match[1],match[2]].some(n=>+n<1||+n>p.nodes.length))fail('Use 1-based edges such as 1>2:request;2>1:reply')
          return [+match[1]-1,+match[2]-1,match[3]?.trim()??'']
        })
        points+=p.nodes.length+p.edges.length
      }
      if(points>2500)fail('Too many cells or edges')
    }
    if(tag==='Image' && !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]{1,65536}={0,2}$/.test(p.src)) fail('Use a small embedded PNG or JPEG')
    if(tag==='Icon' && !icons.includes(p.name)) fail('Unknown icon')
    if(tag==='Stars' && (typeof p.value==='string' || typeof p.value==='number' && (p.value<0||p.value>5))) fail('Expected 0–5')
    if(tag==='Matrix'){
      p.layers??=1
      p.pattern=p.pattern.split('|')
      if(!Number.isInteger(p.layers)||p.layers<1||p.layers>6||p.pattern.length>12||
        p.pattern.some(row=>!/^[0-5]{1,12}$/.test(row)||row.length!==p.pattern[0].length)) fail('Expected rectangular grid of 0–5')
      if((points+=p.pattern.length*p.pattern[0].length*p.layers)>2500) fail('Too many cells')
    }
    if (tag==='Key') {
      p.mark??='block'
      if (!['block','empty','dot','line','rule'].includes(p.mark)) fail('Invalid legend mark')
      if (p.mark==='empty' && (p.color!==undefined || p.opacity!==undefined)) fail('Empty uses the Band background')
      if (typeof p.color==='number' && !(Number.isInteger(p.color) && p.color>=1 && p.color<=5)) fail('Expected color 1–5')
      if (typeof p.opacity==='number' && !(p.opacity>0 && p.opacity<=1)) fail('Expected opacity in (0,1]')
    }
    if (tag==='Band') {
      if(p.bind && (p.start!==undefined || typeof p.value!=='number' || p.value<=0)) fail('A draggable band needs a positive fixed length and no start')
      if (p.max<=0 || typeof p.start==='number' && (p.start<0 || p.start+(typeof p.value==='number'?p.value:0)>p.max) || typeof p.value==='string' ||
          (typeof p.value==='number' && (p.value<0 || p.value>p.max))) fail('Band requires 0 ≤ value ≤ max and positive max')
      if (p.cells!==undefined && (!Number.isInteger(p.cells) || p.cells<1 || p.cells>96)) fail('Expected 1–96 cells')
    }
    if (tag==='Flow') {
      if (p.steps && (p.from || p.to || p.via || p.active!==undefined)) fail('Use steps alone or from/to')
      if (!p.steps && !(p.from && p.to)) fail('Provide steps or from and to')
      for (const key of p.steps?['steps']:['from','to']) {
        const labels=p[key].split('|').map(s=>s.trim())
        if (labels.some(s=>!s) || (key==='steps' ? labels.length<2 || labels.length>8 : labels.length>4))
          fail('Expected 2–8 steps or 1–4 labels per side')
        p[key]=labels
      }
      if (!p.steps) {
        if (!p.via && p.from.length>1 && p.to.length>1 && p.from.length!==p.to.length)
          fail('Many-to-many needs a shared via node or matching pairs')
        if (p.active!==undefined && (p.from.length!==1 || p.to.length===1)) fail('active requires one input and multiple outputs')
        if (typeof p.active==='number' && (!Number.isInteger(p.active) || p.active<0 || p.active>p.to.length))
          fail('active is outside the output count')
      }
    }
    if (tag==='State' || tag==='Let') {
      if (!/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(p.name) || names.has(p.name) || p.name==='x' ||
          p.name in arity || p.name in Object.prototype) fail('Invalid or duplicate state '+p.name)
      names.add(p.name)
      if (tag==='State') initial[p.name] = p.initial
      else derived.push([p.name,p.value])
    }
    if (p.bindX && p.bindX===p.bindY) fail('Use different states for each axis')
    for (const key of [p.bind,p.bindX,p.bindY]) if (key) {
      if (!Object.hasOwn(initial,key) || Object.hasOwn(inputs,key) || ['pi','e'].includes(key)) fail('Bind to an earlier State')
      bindings.push(key)
    }
    if (tag==='Choice' || tag==='Slider' || tag==='Toggle') {
      if(tag==='Toggle'){p.min=0;p.max=1}
      if (controls[p.bind]) fail('Only one range or choice per State')
      if (tag==='Choice') {
        p.options = p.options.split('|').map(s=>s.trim())
        if (p.options.length<2 || p.options.length>12 || p.options.some(s=>!s)) fail('Invalid options')
        p.min=0; p.max=p.options.length-1
      }
      p.step ??= 1
      const steps = (p.max-p.min)/p.step
      const start = (initial[p.bind]-p.min)/p.step
      if (!(steps>=1 && steps<=1e6 && start>=0 && start<=steps+1e-7) ||
        [steps,start].some(v=>Math.abs(v-Math.round(v))>1e-7)) fail('Invalid range, step or initial value')
      controls[p.bind] = {min:p.min,max:p.max,step:p.step}
    }
    if (tag==='Plot' && (!(p.xMin<p.xMax && p.yMin<p.yMax) || (p.logY && p.yMin<=0))) fail('Invalid axes')
    if (tag==='Diagram' && !(p.width>=1 && p.width<=4096 && p.height>=1 && p.height<=4096 && p.height<=p.width*3)) fail('Invalid viewBox')
    const children = []
    for (const child of el.children) {
      if (child.type==='JSXText' && !child.value.trim() && (child.value.includes('\n') || ![...textTags,'Math','Term'].includes(tag))) continue
      if (leaves.includes(tag)) fail('Unexpected children')
      if (child.type==='JSXElement') {
        if (textTags.includes(tag)) fail('Use text and expressions only')
        if (tag==='UI' && child.openingElement.name.name==='Param') continue
        if (tag==='Diagram') {
          const opening=child.openingElement
          const repeat=opening.attributes.find(a=>a.name?.name==='repeat')
          if (repeat) {
            if (!repeat.value?.expression) fail('Use repeat={count}')
            const n=evaluate(expression(repeat.value?.expression,new Set(),budget),{})
            if(names.has('i') || !Number.isInteger(n) || n<1 || n>128) fail('repeat needs 1–128 copies and a free index i')
            const copy={...child,openingElement:{...opening,attributes:opening.attributes.filter(a=>a!==repeat)}}
            for(let i=0;i<n;i++) {
              values.i=i
              children.push(node(copy,tag,depth+1))
            }
            delete values.i
            continue
          }
        }
        const item = node(child,tag,depth+1)
        if (!['State','Let'].includes(item.tag)) children.push(item)
      } else {
        if (![...textTags,'Math','Term'].includes(tag)) fail('Wrap text in Text')
        if (child.type==='JSXText') children.push(child.value.replace(/\s+/g,' '))
        else if (child.type==='JSXExpressionContainer') children.push(expr(child.expression))
        else fail('Invalid child')
      }
    }
    if(tag==='Tabs'){
      if(p.panels){
        if(children.length)fail('Use either panels or child elements')
        for(const text of p.panels)children.push({tag:'Text',p:{},children:[text]})
        delete p.panels
      }
      if(children.length!==p.options.length)fail('Provide one panel per option')
    }
    if (!leaves.includes(tag) && !children.length) fail('Empty container')
    if(tag==='Network'){
      const hub=p.layout==='hub'
      if(!['hub','layers'].includes(p.layout)||children.length<2||children.length>9||
        children.some(c=>c.tag!==(hub?'Node':'Layer')||c.children.length>4)) fail('Expected hub nodes or layers of 1–4 nodes')
      if(!hub && children.some((c,i)=>i && c.children.length>1 && children[i-1].children.length>1))
        fail('Insert a shared layer between branches')
    }
    if (['Sup','Frac'].includes(tag) && (children.length!==2 || children.some(x=>x.tag!=='Term'))) fail('Expected two Term children')
    if (tag==='Diagram') {
      const anchors=new Map()
      children.forEach(({p},index)=>{
        if (p.anchor===undefined) return
        if (anchors.has(p.anchor)) fail('Duplicate anchor '+p.anchor)
        anchors.set(p.anchor,index)
        delete p.anchor
      })
      for (const {tag,p} of children) if (tag==='Arc') {
        if (p.from===p.to) fail('Arc needs two different anchors')
        for (const key of ['from','to']) {
          if (!anchors.has(p[key])) fail('Unknown anchor '+p[key])
          p[key]=anchors.get(p[key])
        }
      }
    }
    if (tag==='Plot') {
      if (children.length>5) fail('At most 5 lines per chart')
      const bars=children.filter(c=>c.tag==='Bar')
      if(bars.length){
        if(p.logY || p.yMin>0 || p.yMax<0)fail('Bar requires a linear axis including zero')
        if(bars.some(c=>c.p.stack!==bars[0].p.stack))fail('Set stack on all bars or none')
        const xs=bars[0].p.points
        if(bars.some(c=>c.p.points.length!==xs.length || c.p.points.some(([x],i)=>x!==xs[i][0])))fail('Align Bar x values')
      }
      for (const series of children) {
        const data=series.p.points
        if (data?.some(([x,y],i)=>(i && x<=data[i-1][0]) || (p.logY && y<=0)))
          fail('Series requires strictly increasing x and positive y on log axes')
      }
    }
    return {tag,p,children}
  }
  const ui = node(root,null,0)
  for (const key of bindings) if (!controls[key]) throw Error('Provide a Slider, Choice or Toggle for '+key)
  return {ui,initial,derived,controls,defaults}
}
function exportTools(main,en){
  const bar=document.createElement('div')
  bar.className='iui-export'
  main.append(bar)
  const svgNS='http://www.w3.org/2000/svg'
  const snapshot=()=>{
    const width=Math.ceil(main.getBoundingClientRect().width)+Math.max(0,
      ...Array.from(main.querySelectorAll('.scroll'),el=>el.scrollWidth-el.clientWidth))
    const height=main.scrollHeight
    if(!width || !height || width*height>16000000 || Math.max(width,height)>16000)throw Error('size')
    const copy=main.cloneNode(true)
    copy.querySelector('.iui-export').remove()
    const keys=('display position top left right bottom width height padding margin box-sizing overflow opacity '+
      'border-top border-right border-bottom border-left border-radius color background-color background-image box-shadow font-family font-size font-weight '+
      'font-style line-height text-align white-space letter-spacing overflow-wrap vertical-align text-decoration '+
      'flex-direction flex-wrap align-items align-self justify-content justify-self gap grid-template-columns '+
      'grid-column grid-row list-style border-collapse text-anchor fill stroke stroke-width stroke-dasharray '+
      'vector-effect z-index accent-color').split(' ')
    const sources=[main,...main.querySelectorAll('*')]
    const targets=[copy,...copy.querySelectorAll('*')]
    for(const [i,el] of targets.entries()){
      const src=sources[i],style=getComputedStyle(src)
      if(src.localName==='input'){
        el.setAttribute('value',src.value)
        if(src.type==='checkbox')el.toggleAttribute('checked',src.checked)
      }
      if(src.localName==='select'){
        Array.from(el.options).forEach((opt,j)=>opt.toggleAttribute('selected',j===src.selectedIndex))
      }
      for(const key of keys){
        const value=style.getPropertyValue(key)
        if(!value || value.includes('url('))continue
        if(src.namespaceURI===svgNS && key!=='display' && /^(width|height|top|left|bottom|right|position|background.*|border.*)$/.test(key))continue
        el.style.setProperty(key,value)
      }
      if(src.namespaceURI===svgNS && src.localName==='svg' && !src.ownerSVGElement){
        el.setAttribute('width',src.clientWidth)
        el.setAttribute('height',src.clientHeight)
      }
      if(src.matches('button') && !src.closest('.categories,.t-list'))el.style.whiteSpace='nowrap'
      // Let tracker text size to the export renderer's font metrics.
      if(src.matches('.tracker :is(.t-meta,.t-info,.t-foot)'))el.style.height='auto'
      if(src.matches('.tracker :is(.t-meta,.t-info,.t-foot)>*')){
        el.style.width='auto'
        el.style.height='auto'
      }
      if(src.matches('.tracker .t-foot .t-readout'))el.style.marginInlineEnd='auto'
      if(src.matches('.tracker .t-foot button>span')){
        el.style.width='auto'
        el.style.whiteSpace='nowrap'
      }
      if(src.matches('.scroll')){
        el.style.overflow='visible'
        el.style.width=src.scrollWidth+'px'
      }
      if(src.closest('table') && src.localName!=='table'){
        el.style.width='auto'
        el.style.height='auto'
      }
      if(src.matches('table')){
        el.style.height='auto'
        el.style.borderSpacing='0'
      }
      if(src.matches('.flow li+li')) {
        const arrow=document.createElement('span')
        const vertical=getComputedStyle(src.parentElement).flexDirection==='column'
        arrow.textContent=vertical?'↓':'→'
        arrow.style.cssText='position:absolute;width:24px;text-align:center;'+(vertical?'bottom:100%;left:calc(50% - 12px)':'right:100%')
        el.prepend(arrow)
      }
    }
    copy.querySelectorAll('script,style,[hidden]').forEach(el=>el.remove())
    if(main.querySelector('h2')?.clientHeight===1)copy.querySelector('h2').remove()
    copy.style.margin='0'
    copy.style.width=width+'px'
    const svg=document.createElementNS(svgNS,'svg')
    const pad=12
    const w=width+2*pad,h=height+2*pad
    svg.setAttribute('width',w)
    svg.setAttribute('height',h)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    const bg=document.createElementNS(svgNS,'rect')
    bg.setAttribute('width','100%');bg.setAttribute('height','100%')
    const [r,g,b]=getComputedStyle(main).color.match(/[\d.]+/g).map(Number)
    bg.setAttribute('fill',.3*r+.59*g+.11*b>140?'#191b20':'#fff')
    const content=document.createElementNS(svgNS,'foreignObject')
    for(const [k,v] of Object.entries({x:pad,y:pad,width,height}))content.setAttribute(k,v)
    content.append(copy)
    svg.append(bg,content)
    return {xml:new XMLSerializer().serializeToString(svg),w,h}
  }
  async function download(type){
    await new Promise(requestAnimationFrame)
    const {xml,w,h}=snapshot()
    let blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'})
    if(type==='PNG'){
      const image=new Image()
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
      await image.decode()
      const scale=Math.min(2,16000/Math.max(w,h),Math.sqrt(16000000/(w*h)))
      const canvas=document.createElement('canvas')
      canvas.width=Math.ceil(w*scale)
      canvas.height=Math.ceil(h*scale)
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
      blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
      if(!blob)throw Error('png')
    }
    const filename='intelligent-ui.'+type.toLowerCase()
    if(window.orca?.files?.saveAs){
      return window.orca.files.saveAs({suggestedName:filename,mimeType:blob.type.split(';')[0],data:await blob.arrayBuffer()})
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=filename
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  for(const type of ['PNG','SVG']){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=type
    button.title=(en?'Export ':'导出 ')+type
    button.onclick=async()=>{
      button.disabled=true
      try{await download(type);button.textContent=type}
      catch{button.textContent=type+(en?' failed':' 失败')}
      finally{button.disabled=false}
    }
    bar.append(button)
  }
}
function drawPlot(parent,p,children,{element,updates,read,state,set,format,color,evaluate,drag,cleanup}) {
  const chart=element(parent,'div')
  chart.className='plot'
  const legend=element(chart,'div')
  legend.className='legend'
  const svg=element(chart,'svg',undefined,'svg')
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',[p.xLabel,p.yLabel,...children.map(line=>line.p.label)].filter(Boolean).join(' · '))
  const scale=p.logY?Math.log10:v=>v
  const bottom=scale(p.yMin), top=scale(p.yMax)
  const lines=children.map(({tag,p:line},i)=>{
    const label=element(legend,'span')
    const sample=element(label,'i')
    element(label,'span',line.label)
    const output=element(label,'b')
    return {tag,line,label,sample,output,index:i}
  })
  function add(tag,attrs,text,host=svg) {
    const el=element(host,tag,text,'svg')
    for (const [key,v] of Object.entries(attrs)) el.setAttribute(key,v)
    return el
  }
  const width=()=>Math.max(220,Math.floor(chart.clientWidth))
  const left=58, right=18, y0=22
  const compact=v=>v===0?'0':Math.abs(v)<0.001||Math.abs(v)>=10000?v.toExponential(1):String(+v.toPrecision(4))
  // Only expression dependencies invalidate the expensive sampled paths.
  const deps=new Set()
  function watch(tree){
    if(!Array.isArray(tree))return
    if(tree[0]==='get' && tree[1]!=='x')deps.add(tree[1])
    else tree.forEach(watch)
  }
  for(const {line} of lines)Object.values(line).forEach(watch)
  const keys=[...deps]
  const nearest=(xs,x)=>{
    let a=0,b=xs.length
    while(a<b){
      const mid=(a+b)>>1
      if(xs[mid]<x)a=mid+1
      else b=mid
    }
    return a && (a===xs.length || x-xs[a-1]<=xs[a]-x)?a-1:a
  }
  let last,markers,samples=[]
  function draw(){
    if(!chart.clientWidth)return
    const w=width(),next=[w,...keys.map(k=>state[k])]
    if(!last || next.some((v,i)=>!Object.is(v,last[i]))){
      last=next
      layout(w)
    }
    markers()
  }
  function layout(w) {
    const span=w-left-right
    const height=Math.max(157,Math.min(300,Math.round(span/2.4)))
    const baseline=y0+height
    const xpx=x=>left+span*((x-p.xMin)/(p.xMax-p.xMin))
    const ypx=y=>y0+height*(1-(scale(y)-bottom)/(top-bottom))
    const inside=(x,y)=>x>=p.xMin && x<=p.xMax && y>=p.yMin && y<=p.yMax
    const graphs=[]
    for(const item of lines){
      const {line,label,index,sample}=item
      label.hidden=line.when!==undefined && !read(line.when)
      if(label.hidden)continue
      const stroke=color(read(line.color??index+1))
      sample.style.background=stroke
      const y=x=>evaluate(line.y,{...state,x})
      const points=line.points??Array.from({length:241},(_,i)=>{
        const x=p.xMin+(p.xMax-p.xMin)*(i/240)
        return [x,y(x)]
      })
      const xs=line.points?.map(pair=>pair[0])
      graphs.push({...item,points,stroke,y,xs})
    }
    samples=graphs.length && graphs.every(g=>g.xs)?
      [...new Set(graphs.flatMap(g=>g.xs))].filter(x=>x>=p.xMin && x<=p.xMax).sort((a,b)=>a-b):[]
    svg.replaceChildren()
    svg.setAttribute('viewBox','0 0 '+w+' '+(baseline+45))
    const text=(x,y,value,anchor='middle')=>add('text',{x,y,'text-anchor':anchor},value)
    const grid=(x1,y1,x2,y2)=>add('line',{x1,y1,x2,y2,class:'guide'})
    text(left,11,(p.yLabel??'')+(p.logY?' · log₁₀':''),'start')
    text(left+span/2,baseline+40,p.xLabel??'')
    const ticks=w<450?2:4
    for(let i=0;i<=ticks;i++){
      const x=left+i*span/ticks
      grid(x,y0,x,baseline)
      text(x,baseline+18,compact(p.xMin+(p.xMax-p.xMin)*i/ticks),i===ticks?'end':i?'middle':'start')
    }
    for(let i=0;i<=4;i++){
      const y=y0+height*i/4, value=top-(top-bottom)*i/4
      grid(left,y,w-right,y)
      text(left-7,y+4,compact(p.logY?10**value:value),'end')
    }
    const layer=add('svg',{x:left,y:y0,width:span,height,viewBox:[left,y0,span,height].join(' '),overflow:'hidden'})
    const bars=graphs.filter(g=>g.tag==='Bar')
    const sums=new Map()
    for(const graph of graphs){
      const {tag,line,points,stroke,index}=graph
      if(tag==='Bar'){
        const slots=line.stack?1:bars.length
        const gap=Math.min(96,...points.slice(1).map(([x],i)=>xpx(x)-xpx(points[i][0])))
        const bw=gap*.78/slots
        graph.offset=line.stack?0:(bars.indexOf(graph)-(slots-1)/2)*bw
        graph.ends=points.map(([x,y])=>{
          const key=x+':'+(y<0)
          const start=line.stack?(sums.get(key)??0):0,end=start+y
          sums.set(key,end)
          const a=ypx(start),b=ypx(end)
          if(Number.isFinite(a+b+xpx(x)))add('rect',{x:xpx(x)+graph.offset-bw*.46,y:Math.min(a,b),
            width:bw*.92,height:Math.abs(a-b),fill:stroke,opacity:.85},null,layer)
          return end
        })
        continue
      }
      let d='',area='',start,end
      const close=()=>{
        if(start===undefined)return
        const base=ypx(Math.max(p.yMin,Math.min(0,p.yMax)))
        if(tag==='Area')add('path',{d:area+'L'+end+' '+base+'L'+start+' '+base+'Z',fill:stroke,opacity:.2},null,layer)
        area='';start=undefined
      }
      for(const [x,y] of points){
        const a=xpx(x),b=ypx(y)
        if(!Number.isFinite(a+b) || Math.max(Math.abs(a),Math.abs(b))>1e7){close();continue}
        const part=(start===undefined?'M':'L')+a.toFixed(2)+' '+b.toFixed(2)
        d+=part
        if(tag==='Area')area+=part
        start??=a;end=a
      }
      close()
      add('path',{d,fill:'none',stroke,'stroke-width':2.5,'stroke-dasharray':index%2?'6 4':'none'},null,layer)
      if(line.points && points.length<=100)
        for(const [x,y] of points)if(inside(x,y))add('circle',{cx:xpx(x),cy:ypx(y),r:3,fill:stroke})
    }
    if(!p.bind){markers=()=>{};return}
    const guide=add('line',{y1:y0,y2:baseline,stroke:'currentColor','stroke-dasharray':'3 3'},null,layer)
    for(const g of graphs)g.dot=add('circle',{r:5,fill:g.stroke,stroke:'var(--bg)','stroke-width':2})
    markers=()=>{
      const selected=state[p.bind]
      const picked=samples.length?samples[nearest(samples,selected)]:selected
      guide.setAttribute('x1',xpx(picked))
      guide.setAttribute('x2',xpx(picked))
      for(const {xs,y,points,dot,output,offset=0,ends} of graphs){
        const i=xs?nearest(xs,selected):0
        const x=xs?xs[i]:selected,value=xs?points[i][1]:y(x)
        const end=ends?ends[i]:value
        output.textContent=(xs && x!==selected?'x='+format(x)+' · ':'')+format(value)
        const visible=inside(x,end)
        dot.style.display=visible?'':'none'
        if(visible){
          dot.setAttribute('cx',xpx(x)+offset)
          dot.setAttribute('cy',ypx(end))
        }
      }
    }
  }
  if (p.bind) drag(svg,fraction=>{
    const frac=(fraction*width()-left)/(width()-left-right)
    const x=p.xMin+(p.xMax-p.xMin)*Math.min(1,Math.max(0,frac))
    set(p.bind,samples.length?samples[nearest(samples,x)]:x)
  })
  let frame
  updates.push(()=>{
    if(!last)draw()
    else frame??=requestAnimationFrame(()=>{frame=undefined;draw()})
  })
  cleanup.push(()=>{if(frame!==undefined)cancelAnimationFrame(frame)})
  const observer=new ResizeObserver(draw)
  observer.observe(chart)
  cleanup.push(()=>observer.disconnect())
}
function drawRelation(parent,tag,p,{element,updates,read,format,color,children,cleanup,drag,set,state,controls,en}) {
  if(tag==='Graph' || tag==='Sequence'){
    const figure=element(parent,'figure')
    const scroll=element(figure,'div')
    scroll.className='scroll'
    const svg=element(scroll,'svg',undefined,'svg')
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',p.label)
    const add=(tag,attrs,text)=>{
      const el=element(svg,tag,text,'svg')
      for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
      return el
    }
    const text=(x,y,label,cap)=>{
      const el=add('text',{x,y,'text-anchor':'middle',fill:'currentColor','font-size':13},label)
      if(label.replace(/[^\x00-\x7f]/g,'xx').length*7>cap){
        el.setAttribute('lengthAdjust','spacingAndGlyphs')
        el.setAttribute('textLength',cap)
      }
    }
    const seq=tag==='Sequence',n=p.nodes.length
    const ranks=p.nodes.map(()=>0)
    if(!seq){
      // Longest path through the acyclic part. Arrange remaining cycles on a ring.
      const degree=p.nodes.map(()=>0)
      for(const [a,b] of p.edges)if(a!==b)degree[b]++
      const queue=degree.flatMap((d,i)=>d?[]:[i])
      for(const a of queue)for(const [u,v] of p.edges)if(u===a && u!==v){
        ranks[v]=Math.max(ranks[v],ranks[u]+1)
        if(!--degree[v])queue.push(v)
      }
      if(queue.length<n)ranks.fill(-1)
    }
    const ring=ranks[0]<0
    const rows=Array.from({length:Math.max(...ranks)+1},(_,i)=>ranks.flatMap((r,j)=>r===i?[j]:[]))
    const w=seq?n*128:ring?Math.max(340,n*72):Math.max(300,...rows.map(r=>r.length*130))
    const h=seq?70+p.edges.length*56:ring?w*.78:rows.length*101+24
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    svg.style.cssText='display:block;width:100%;min-width:'+Math.round(w*.86)+'px;max-width:'+Math.round(w*1.35)+'px;margin:auto'
    const coords=p.nodes.map((_,i)=>{
      if(seq)return [64+i*128,26]
      const a=i*2*Math.PI/n
      if(ring)return [w/2+(w/2-64)*Math.sin(a),h/2-(h/2-54)*Math.cos(a)]
      const row=rows[ranks[i]]
      return [(row.indexOf(i)+.5)*w/row.length,57+ranks[i]*101]
    })
    if(seq)for(const [x] of coords)add('line',{x1:x,x2:x,y1:45,y2:h-8,stroke:'var(--sub)','stroke-dasharray':'4 5'})
    const highlights=[],list=!seq && p.edges.some(e=>e[2])?element(figure,'ol'):null
    p.edges.forEach(([a,b,label],i)=>{
      let [x,y]=coords[a],[u,v]=coords[b]
      if(seq)y=v=84+i*56
      const ink=color(1),self=a===b
      let d,angle,mx,my
      if(self){
        const side=seq && a===n-1?-1:1
        if(seq){
          d='M'+x+' '+y+'h'+48*side+'v16H'+x
          u=x;v=y+16;angle=side===1?Math.PI:0;mx=x+side*25;my=y-7
        }else{
          d='M'+(x-14)+' '+(y-18)+'v-24h28v24'
          u=x+14;v=y-18;angle=Math.PI/2;mx=x;my=y-45
        }
      }else{
        const dx=u-x,dy=v-y
        angle=Math.atan2(dy,dx)
        const t=seq?0:Math.min(54/Math.abs(dx),18/Math.abs(dy))
        const offset=!seq && p.edges.some(([c,d])=>c===b && d===a)?7:0
        x+=t*dx-offset*Math.sin(angle);y+=t*dy+offset*Math.cos(angle)
        u-=t*dx+offset*Math.sin(angle);v-=t*dy-offset*Math.cos(angle)
        d='M'+x+' '+y+'L'+u+' '+v
        mx=(x+u)/2;my=(y+v)/2-7
      }
      const path=add('path',{d,fill:'none',stroke:ink,'stroke-width':1.8})
      add('path',{d:'M0 0L-9 -4L-9 4Z',fill:ink,transform:'translate('+u+' '+v+') rotate('+angle*180/Math.PI+')'})
      if(seq){
        text(mx,my,label||String(i+1),Math.max(84,Math.abs(u-x)-6))
        highlights.push(path)
      }else if(list)element(list,'li',p.nodes[a]+' → '+p.nodes[b]+(label?' · '+label:''))
    })
    p.nodes.forEach((label,i)=>{
      const [x,y]=coords[i]
      const box=add('rect',{x:x-54,y:y-18,width:108,height:36,rx:9,fill:'var(--surface)',stroke:color(1)})
      text(x,y+4,label,96)
      if(!seq)highlights.push(box)
    })
    if(p.active!==undefined)updates.push(()=>{
      const active=read(p.active)
      highlights.forEach((el,i)=>{
        el.setAttribute('stroke',color(active===i+1?2:1))
        el.setAttribute('stroke-width',active===i+1?3.5:1.5)
      })
    })
    element(figure,'figcaption',p.label)
    return
  }
  if(tag==='Matrix'){
    const figure=element(parent,'figure')
    figure.className='matrix'
    const stack=element(figure,'div')
    stack.setAttribute('role','img')
    stack.setAttribute('aria-label',p.label+' · '+p.layers+(en?(p.layers===1?' layer':' layers'):' 层')+' · '+p.pattern.join(' / '))
    for(let i=0;i<p.layers;i++){
      const plane=element(stack,'div')
      const shift=p.layers===1?0:22*i/(p.layers-1)
      plane.style.inset=(p.layers===1?'0':shift+'% '+shift+'% '+(22-shift)+'% '+(22-shift)+'%')
      plane.style.gridTemplateColumns='repeat('+p.pattern[0].length+',1fr)'
      for(const row of p.pattern) for(const n of row){
        const cell=element(plane,'i')
        cell.style.background=n==='0'?'var(--empty)':color(+n)
        if(p.layers>1)cell.style.opacity='.29'
      }
    }
    element(figure,'figcaption',p.label)
    return
  }
  if(tag==='Network'){
    const figure=element(parent,'figure')
    const hub=p.layout==='hub'
    const net=element(figure,'div')
    net.className='network '+p.layout
    const svg=element(net,'svg',undefined,'svg')
    svg.setAttribute('aria-hidden','true')
    const node=(row,{p:n})=>{
      const el=element(row,'div')
      el.className='vertex'
      element(el,'b',n.label)
      if(n.detail)element(el,'span',n.detail)
      if(n.note)element(el,'small',n.note)
      updates.push(()=>el.style.setProperty('--ink',color(read(n.color??5))))
      return el
    }
    const links=[]
    function link(a,b){
      const path=element(svg,'path',undefined,'svg')
      links.push([a,b,path])
    }
    if(hub){
      const left=element(net,'div'), center=node(net,children[0]),right=element(net,'div')
      children.slice(1).forEach((child,i)=>link(center,node(i%2?right:left,child)))
    }else{
      let last=[]
      for(const layer of children){
        const row=element(net,'div')
        const nodes=layer.children.map(child=>node(row,child))
        for(const a of last)for(const b of nodes)link(a,b)
        last=nodes
      }
    }
    const connect=()=>{
      const rect=net.getBoundingClientRect()
      if(!rect.width)return
      const pos=el=>{
        const r=el.getBoundingClientRect()
        return [r.left-rect.left+r.width/2,r.top-rect.top+r.height/2,r.height/2,r.width/2]
      }
      for(const [a,b,path] of links){
        const [x,y,h,w]=pos(a),[u,v,k,q]=pos(b)
        if(hub){
          const dx=u-x,dy=v-y
          const s=1/Math.max(Math.abs(dx)/w,Math.abs(dy)/h)
          const t=1/Math.max(Math.abs(dx)/q,Math.abs(dy)/k)
          path.setAttribute('d','M'+(x+dx*s)+' '+(y+dy*s)+' L'+(u-dx*t)+' '+(v-dy*t))
        }else{
          const mid=(y+h+v-k)/2
          path.setAttribute('d','M'+x+' '+(y+h)+' V'+mid+' H'+u+' V'+(v-k))
        }
      }
    }
    const observer=new ResizeObserver(connect)
    observer.observe(net)
    for(const el of net.querySelectorAll('.vertex'))observer.observe(el)
    cleanup.push(()=>observer.disconnect())
    element(figure,'figcaption',p.label)
    connect()
    return
  }
  if(tag==='Band' && p.cells>1 && !p.slim && !parent.lastElementChild?.matches('.band,.keys'))
    element(parent,'small',en?'Color shows the amount in each row. Gray shows the remainder.':'实色表示本行标出的数量，灰色表示剩余部分。')
  const root=element(parent,'div')
  root.className=tag.toLowerCase()
  updates.push(()=>root.style.setProperty('--ink',color(read(p.color??1))))
  if(tag==='Band') {
    if(p.inline)root.classList.add('inline')
    if(p.slim)root.classList.add('slim')
    const title=element(root,'div')
    element(title,'span',p.label)
    const value=element(title,'b')
    const track=element(root,'div')
    track.className='track'
    track.setAttribute('aria-hidden','true')
    const cells=Array.from({length:p.cells??1},()=>element(track,'i'))
    if(p.bind)drag(track,x=>{
      const {min,max}=controls[p.bind]
      set(p.bind,min+x*(max-min))
    })
    const unit=p.unit??''
    const prefix=unit.match(/^\s*[/／]\s*(\d+(?:\.\d+)?)/)
    const total=p.cells>1||p.fraction
    const suffix=(total?' / '+format(p.max):'')+(total && Number(prefix?.[1])===p.max ? unit.slice(prefix[0].length) : unit)
    updates.push(()=>{
      const n=read(p.value)
      const start=p.bind?state[p.bind]:read(p.start??0)
      const valid=Number.isFinite(n) && n>=0 && Number.isFinite(start) && start>=0 && start+n<=p.max
      const share=p.percent?' ('+format(Math.round(n/p.max*1000)/10)+'%)':''
      value.textContent=valid ? p.rating??(format(n)+suffix+share) : '—'
      const percent=(v,i)=>100*Math.min(1,Math.max(0,v/p.max*cells.length-i))+'%'
      cells.forEach((cell,i)=>{
        cell.style.setProperty('--start',percent(valid?start:0,i))
        cell.style.setProperty('--fill',percent(valid?start+n:0,i))
      })
    })
    return
  }
  if(p.steps) {
    const list=element(root,'ol')
    for(const step of p.steps) element(list,'li',step)
    return
  }
  function row(labels) {
    const group=element(root,'div')
    group.className='nodes'
    return labels.map(label=>element(group,'span',label))
  }
  const center=(i,n)=>(i+0.5)*360/n
  const paths=[]
  function connectors(n,m,arrow) {
    const svg=element(root,'svg',undefined,'svg')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('viewBox','0 0 360 40')
    svg.setAttribute('preserveAspectRatio','none')
    for(let i=0;i<Math.max(n,m);i++) {
      const a=center(i%n,n), b=center(i%m,m)
      const path=element(svg,'path',undefined,'svg')
      const tip=arrow ? ' M'+(b-4)+' 34 L'+b+' 39 L'+(b+4)+' 34' : ''
      path.setAttribute('d','M'+a+' 0 C'+a+' 21 '+b+' 14 '+b+' 32 V39'+tip)
      if(arrow) paths.push(path)
    }
  }
  row(p.from)
  if(p.via) {
    connectors(p.from.length,1,false)
    element(root,'div',p.via).className='junction'
  }
  connectors(p.via?1:p.from.length,p.to.length,true)
  const targets=row(p.to)
  if(p.active!==undefined) {
    updates.push(()=>{
      const n=read(p.active)
      const valid=Number.isInteger(n) && n>=0 && n<=targets.length
      targets.forEach((target,i)=>{
        const off=!valid || i>=n
        paths[i].style.display=off?'none':''
        target.classList.toggle('off',off)
        target.setAttribute('aria-hidden',String(off))
      })
    })
  }
}
function mount({ui,initial,derived,controls},evaluate,drawPlot,drawRelation,container,embedded=false,previous,en=false) {
  const main = container ?? document.querySelector('main')
  const state = {...initial,...previous?.state}
  const read = tree=>evaluate(tree,state)
  const updates = []
  const players = [], cleanup = [], nested = []
  const ns = {math:'http://www.w3.org/1998/Math/MathML', svg:'http://www.w3.org/2000/svg'}
  const format = v=>typeof v==='string' ? v : Number.isFinite(v) ? String(+v.toPrecision(7)) : '—'
  const palette = ['#087a77','#c25a23','#565ccc','#a83672','#3073ab']
  const color = n=>Number.isInteger(n) && n>=1 && n<=5 ? 'var(--chart-'+n+','+palette[n-1]+')' : 'currentColor'
  function element(parent,tag,text,space) {
    const el = space ? document.createElementNS(ns[space],tag) : document.createElement(tag)
    if (text!==undefined) el.textContent = text
    parent.append(el)
    return el
  }
  function refresh() {
    for (const [key,tree] of derived) state[key]=read(tree)
    for (const update of updates) update()
  }
  function set(key,v) {
    if (!Number.isFinite(v)) return
    const {min,max,step}=controls[key]
    const value = min+Math.round((v-min)/step)*step
    state[key] = Math.min(max,Math.max(min,+value.toPrecision(14)))
    refresh()
  }
  function button(parent,label,click) {
    const btn = element(parent,'button',label)
    btn.type='button'
    btn.onclick=click
    return btn
  }
  function bindText(el,tree,suffix='') {
    updates.push(()=>{
      const value = format(evaluate(tree,state,true))+suffix
      if (el.textContent!==value) el.textContent=value
    })
  }
  function playback(parent,p) {
    let timer
    const stop=()=>{
      clearInterval(timer)
      timer=null
      btn.textContent=en?'Play':'播放'
      btn.setAttribute('aria-pressed','false')
    }
    const btn=button(parent,en?'Play':'播放',()=>{
      if (timer) return stop()
      players.forEach(fn=>fn())
      if (state[p.bind]>=p.max) set(p.bind,p.min)
      btn.textContent=en?'Pause':'暂停'
      btn.setAttribute('aria-pressed','true')
      timer=setInterval(()=>{
        set(p.bind,state[p.bind]+p.step)
        if (state[p.bind]>=p.max) stop()
      },Math.max(40,Math.min(850,5000*p.step/(p.max-p.min))))
    })
    players.push(stop)
  }
  function drag(svg,pick) {
    svg.classList.add('pick')
    const update=event=>{
      const rect=svg.getBoundingClientRect()
      pick((event.clientX-rect.left)/rect.width,1-(event.clientY-rect.top)/rect.height)
    }
    svg.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return
      players.forEach(stop=>stop())
      svg.setPointerCapture(e.pointerId)
      update(e)
    }
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId)) update(e)}
  }
  function diagram(parent,p,children) {
    const figure=element(parent,'figure')
    const svg=element(figure,'svg',undefined,'svg')
    element(figure,'figcaption',p.label)
    svg.setAttribute('viewBox','0 0 '+p.width+' '+p.height)
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',p.label)
    if (p.bindX || p.bindY) {
      if (p.bindY) svg.style.touchAction=p.bindX?'none':'pan-x'
      drag(svg,(x,y)=>{
        for (const [key,fraction] of [[p.bindX,x],[p.bindY,y]]) if (key) {
          const {min,max}=controls[key]
          set(key,min+fraction*(max-min))
        }
      })
    }
    const arcs=[], labels=[]
    for (const {tag,p:s} of children) {
      const shape=element(svg,({Dot:'circle',Line:'line',Rect:'rect',Label:'text',Trace:'path',Arc:'path'})[tag],undefined,'svg')
      const map={size:'font-size',stroke:'stroke-width'}
      if (tag==='Dot') Object.assign(map,{x:'cx',y:'cy'})
      if (tag==='Label') {
        labels.push(shape)
        shape.setAttribute('text-anchor','middle')
        shape.setAttribute('dominant-baseline','central')
        bindText(shape,s.text)
      }
      if (tag==='Trace' || tag==='Arc') {
        shape.setAttribute('fill','none')
        shape.setAttribute('stroke-linecap','round')
      }
      if (tag==='Arc') {
        const point=el=>el.localName==='circle' ? [el.cx.baseVal.value,el.cy.baseVal.value] :
          [el.x.baseVal.value+el.width.baseVal.value/2,el.y.baseVal.value]
        arcs.push(()=>{
          const a=svg.children[s.from], b=svg.children[s.to], rise=read(s.rise)
          if (!Number.isFinite(rise) || Math.abs(rise)>1e6 ||
              [a,b].some(el=>el.style.display==='none' || el.getAttribute('opacity')==='0'))
            return shape.removeAttribute('d')
          const [x1,y1]=point(a), [x2,y2]=point(b)
          shape.setAttribute('d',`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2-2*rise} ${x2} ${y2}`)
        })
      }
      if (tag==='Trace') {
        const scope={...state}
        updates.push(()=>{
          Object.assign(scope,state)
          let d='',move=true
          for(let i=0;i<=180;i++){
            scope.x=i/180
            const x=evaluate(s.x,scope), y=evaluate(s.y,scope)
            if (!Number.isFinite(x) || !Number.isFinite(y) || Math.max(Math.abs(x),Math.abs(y))>1e6) {move=true;continue}
            d+=(move?'M':'L')+x.toFixed(2)+' '+y.toFixed(2)
            move=false
          }
          shape.setAttribute('d',d)
        })
      }
      updates.push(()=>{
        let valid=true
        for (const [key,tree] of Object.entries(s)) {
          if (tag==='Arc' && ['from','to','rise'].includes(key)) continue
          if (key==='color'||key==='text'||(tag==='Trace' && (key==='x'||key==='y'))) continue
          const value=read(tree)
          if (!Number.isFinite(value) || Math.abs(value)>1e6 || (['r','width','height','size','stroke'].includes(key) && value<0)) { valid=false; break }
          shape.setAttribute(map[key]??key,value)
        }
        shape.setAttribute(tag==='Line'||tag==='Trace'||tag==='Arc'?'stroke':'fill',color(read(s.color)))
        shape.style.display=valid?'':'none'
      })
    }
    // Resolve both ends after all nodes have updated, regardless of SVG paint order.
    updates.push(...arcs)
    if (labels.length) {
      // Measure in viewBox units after text and positions update. getBBox excludes our transform.
      const fit=()=>{
        if (!svg.clientWidth) return
        const boxes=labels.map(el=>el.getBBox())
        const pad=Math.min(2,p.width/10,p.height/10)
        boxes.forEach(({x,y,width,height},i)=>{
          const k=Math.min(1,(p.width-2*pad)/width,(p.height-2*pad)/height)
          const dx=Math.max(pad-x*k,Math.min(0,p.width-pad-(x+width)*k))
          const dy=Math.max(pad-y*k,Math.min(0,p.height-pad-(y+height)*k))
          if (dx || dy || k<1) labels[i].setAttribute('transform',`translate(${dx} ${dy}) scale(${k})`)
          else labels[i].removeAttribute('transform')
        })
      }
      updates.push(fit)
      const observer=new ResizeObserver(fit)
      observer.observe(svg)
      cleanup.push(()=>observer.disconnect())
    }
  }
  function build(parent,item) {
    const {tag,p,children}=item
    if(tag==='Use'){
      const child=mount(item.page,evaluate,drawPlot,drawRelation,parent,true,previous?.nested[nested.length],en)
      const inputs=Object.entries(item.links??{})
      if(inputs.length)updates.push(()=>{
        for(const [name,tree] of inputs){
          const value=read(tree)
          child.state[name]=Number.isFinite(value)?value:NaN
        }
        child.refresh()
      })
      nested.push(child)
      cleanup.push(child)
      return
    }
    if(tag==='Plane'){
      const figure=element(parent,'figure')
      const pad=element(figure,'div')
      pad.className='plane'
      const fill=element(pad,'div')
      element(figure,'figcaption',p.label)
      drag(pad,(x,y)=>{
        for(const [key,n] of [[p.bindX,x],[p.bindY,y]]){
          const {min,max}=controls[key]
          set(key,min+n*(max-min))
        }
      })
      const extent=key=>100*(state[key]-controls[key].min)/(controls[key].max-controls[key].min)+'%'
      updates.push(()=>{
        pad.style.setProperty('--ink',color(read(p.color??1)))
        fill.style.width=extent(p.bindX)
        fill.style.height=extent(p.bindY)
      })
      return
    }
    if (['Band','Flow','Network','Matrix','Graph','Sequence'].includes(tag))
      return drawRelation(parent,tag,p,{element,updates,read,format,color,children,cleanup,drag,set,state,controls,en})
    if(tag==='Divider') return element(parent,'hr')
    if(tag==='Image'){
      const img=element(parent,'img')
      img.className='thumbnail'
      img.alt=p.label
      img.src=p.src
      return
    }
    if(tag==='Icon'){
      const path={
        desktop:'M2 4h20v13H2z M8 21h8 M12 17v4',terminal:'M2 4h20v16H2z M6 9l3 3-3 3 M12 15h5',
        server:'M3 3h18v7H3z M3 14h18v7H3z M6 6.5h1 M6 17.5h1',
        cloud:'M6 19a5 5 0 1 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1 0 8z',
        phone:'M6 2h12v20H6z M11 18h2',message:'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',
        memory:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3 M15 2v3 M9 19v3 M15 19v3 M2 9h3 M2 15h3 M19 9h3 M19 15h3',
        check:'M3 12l6 6L21 5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
        layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'
      }
      const icon=element(parent,'svg',undefined,'svg')
      icon.setAttribute('class','symbol')
      icon.setAttribute('aria-hidden','true')
      icon.setAttribute('viewBox','0 0 24 24')
      element(icon,'path',undefined,'svg').setAttribute('d',path[p.name])
      updates.push(()=>icon.style.color=color(read(p.color)))
      return
    }
    if(tag==='Stars'){
      const rating=element(parent,'div')
      rating.className='stars'
      element(rating,'span',p.label)
      const marks=element(rating,'span','★★★★★')
      marks.setAttribute('aria-hidden','true')
      const value=element(rating,'span')
      updates.push(()=>{
        const n=read(p.value),ok=Number.isFinite(n)&&n>=0&&n<=5
        marks.style.setProperty('--ink',color(read(p.color??1)))
        marks.style.setProperty('--fill',(ok?n*20:0)+'%')
        value.textContent=ok?format(n)+'/5':'—'
      })
      return
    }
    if(tag==='Steps'){
      const list=element(parent,'ol')
      list.className='steps'
      children.forEach((child,i)=>{
        const row=element(list,'li')
        const mark=element(row,'span',i+1)
        if(p.done!==undefined)updates.push(()=>{
          const done=i<read(p.done)
          mark.classList.toggle('done',done)
          mark.textContent=(done?'✓ ':'')+(i+1)
        })
        build(row,child)
      })
      return
    }
    if (tag==='Legend') {
      const legend=element(parent,'div')
      legend.className='legend keys'
      for (const {p:key} of children) {
        const entry=element(legend,'span')
        const swatch=element(entry,'i')
        swatch.className=key.mark
        swatch.setAttribute('aria-hidden','true')
        element(entry,'span',key.label)
        if (key.mark!=='empty') swatch.style.background=color(key.color)
        if (key.opacity!==undefined) swatch.style.opacity=key.opacity
      }
      return
    }
    if(tag==='TaskTracker'){
      const keys=['needs_you','in_progress','waiting','planned','done','canceled']
      const defaultLabels=en?['Needs you','In progress','Waiting','Planned','Done','Canceled']:['需你处理','进行中','等待中','计划中','已完成','已取消']
      const statusLabel=Object.fromEntries(keys.map((k,i)=>[k,p.labels?p.labels[i]:defaultLabels[i]]))
      const defaultOutcome=en
        ?{needs_you:'Decision requested',in_progress:'In progress',waiting:'Waiting for update',planned:'Planned',done:'Completed',canceled:'Canceled'}
        :{needs_you:'等待你的决定',in_progress:'正在推进',waiting:'等待外部回复',planned:'已列入计划',done:'已完成',canceled:'已取消'}
      const team=p.mode==='team'
      const sk=p.key+'s', bk=p.key+'b', qk=p.key+'q', pk=p.key+'p', vk=p.key+'v', ok=p.key+'o'
      const icon=(parentEl,name,cls='')=>{
        const svg=element(parentEl,'svg',undefined,'svg')
        svg.setAttribute('viewBox','0 0 24 24')
        svg.setAttribute('aria-hidden','true')
        if(cls)svg.setAttribute('class',cls)
        const add=(t,a)=>{const n=element(svg,t,undefined,'svg');for(const [k,v] of Object.entries(a))n.setAttribute(k,v);return n}
        if(name==='stack')add('path',{d:'M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11'})
        else if(name==='inbox')add('path',{d:'m3 13 4-9h10l4 9v6H3zm0 0h5l2 3h4l2-3h5'})
        else if(name==='needs_you'){add('circle',{cx:12,cy:12,r:9});add('path',{d:'M12 7v6m0 3.2v.6'})}
        else if(name==='in_progress'){add('circle',{cx:12,cy:12,r:9});add('path',{d:'M12 6a6 6 0 0 1 0 12Z',fill:'currentColor',stroke:'none'})}
        else if(name==='waiting'){add('circle',{cx:12,cy:12,r:9});add('path',{d:'M9.5 9v6m5-6v6','stroke-width':2.3})}
        else if(name==='planned')add('circle',{cx:12,cy:12,r:8.5,'stroke-dasharray':'3 3.5'})
        else if(name==='done'){add('circle',{cx:12,cy:12,r:9});add('path',{d:'m7.8 12 2.9 3 5.6-6','stroke-width':2.2})}
        else if(name==='canceled'){add('circle',{cx:12,cy:12,r:9});add('path',{d:'m9 9 6 6m0-6-6 6'})}
        else if(name==='right')add('path',{d:'m9 6 6 6-6 6'})
        else if(name==='ref'){add('circle',{cx:6,cy:5,r:2.2});add('circle',{cx:6,cy:19,r:2.2});add('circle',{cx:18,cy:19,r:2.2});add('path',{d:'M6 7.5v9m12 0V9a4 4 0 0 0-4-4h-3'})}
        else if(name==='expand')add('path',{d:'m7 7 5-5 5 5M7 17l5 5 5-5'})
        return svg
      }
      const tally=(rows,k)=>rows.filter(t=>k==='all'||t.s===k).length
      const clear=el=>{if(el.replaceChildren)el.replaceChildren();else if(Array.isArray(el.children))el.children.length=0}
      const openSet=()=>new Set((state[ok]||'').split('\n').filter(Boolean))
      const setOpen=(id,isOpen)=>{
        const cur=openSet()
        if(isOpen)cur.add(id); else cur.delete(id)
        state[ok]=[...cur].join('\n')
      }
      const root=element(parent,'section')
      root.className='tracker'
      root.setAttribute('aria-label',p.scope)

      const head=element(root,'header')
      head.className='t-head'
      const heading=element(head,'div')
      heading.className='t-scope'
      icon(heading,'stack','t-ico')
      element(heading,'span',p.scope).className='t-scope-text'
      const right=element(head,'div')
      right.className='t-head-meta'
      const flag=element(right,'span')
      flag.className='t-flag'
      icon(flag,'inbox','t-flag-ico')
      const flagText=element(flag,'span')
      const stamp=element(right,'span',p.updated)
      stamp.className='t-stamp'

      const meta=element(root,'div')
      meta.className='t-meta'
      const metaLeft=element(meta,'span')
      const metaRight=element(meta,'span')
      const incomplete=p.total!==undefined && p.total>p.tasks.length
      if(incomplete){
        const warn=element(root,'div',en
          ?('Incomplete scope: showing '+p.tasks.length+' of '+p.total+' tasks.')
          :('范围不完整：仅展示 '+p.total+' 项任务中的 '+p.tasks.length+' 项。'))
        warn.className='t-partial'
        warn.setAttribute('role','note')
      }

      const tools=element(root,'div')
      tools.className='t-tools'
      const select=element(tools,'select')
      select.className='t-select'
      select.setAttribute('aria-label',en?'Filter by bot':'按成员筛选')
      const search=element(tools,'input')
      search.className='t-search'
      search.type='search'
      search.autocomplete='off'
      const rosterBtn=button(tools,'',()=>{
        state[vk]=state[vk]==='bots'?'items':'bots'
        state[sk]='all';state[qk]='';state[pk]=0
        search.value=''
        refresh()
      })
      rosterBtn.className='t-roster-btn'

      if(team){
        const allOpt=element(select,'option',(en?'All ':'全部 ')+p.roster.length+(en?(p.roster.length===1?' bot':' bots'):' 个成员'))
        allOpt.value='-1'
        p.roster.forEach((b,idx)=>{
          const cnt=p.tasks.filter(t=>t.b===b.name).length
          const opt=element(select,'option',b.name+(b.paused?(en?' · paused':' · 已暂停'):'')+' ('+cnt+')')
          opt.value=String(idx)
        })
        select.onchange=()=>{
          const idx=Number(select.value)
          state[bk]=Number.isInteger(idx)&&idx>=0&&idx<p.roster.length?idx:-1
          state[sk]='all';state[qk]='';state[pk]=0
          search.value=''
          refresh()
        }
      }
      search.oninput=()=>{
        state[qk]=search.value
        state[pk]=0
        refresh()
      }
      search.onkeydown=e=>{
        if(e.key==='Escape' && state[qk]){
          e.preventDefault()
          state[qk]='';search.value='';state[pk]=0
          refresh()
        }
      }

      const filters=element(root,'div')
      filters.className='t-filters'
      filters.setAttribute('role','group')
      filters.setAttribute('aria-label',en?'Filter by status':'按状态筛选')
      const chips={}
      for(const k of ['all',...keys]){
        const chip=button(filters,'',()=>{
          state[sk]=k
          state[pk]=0
          refresh()
        })
        chip.className='t-chip s-'+k
        if(k!=='all')icon(chip,k,'t-chip-ico')
        element(chip,'span',k==='all'?(en?'All':'全部'):statusLabel[k])
        const num=element(chip,'span','0')
        num.className='t-num'
        chips[k]={chip,num}
      }

      const strip=element(root,'div')
      strip.className='t-strip'
      strip.setAttribute('aria-hidden','true')

      const list=element(root,'div')
      list.className='t-list'
      list.addEventListener('keydown',e=>{
        if(e.key==='Escape'){
          const det=e.target.closest('details')
          if(det && det.open){
            e.preventDefault()
            det.open=false
            setOpen(det.getAttribute('data-id'),false)
            syncExpand()
            det.querySelector('summary')?.focus()
          }
        }
      })

      const foot=element(root,'div')
      foot.className='t-foot'
      const readout=element(foot,'span')
      readout.className='t-readout'
      readout.setAttribute('aria-live','polite')
      const firstBtn=button(foot,'«',()=>{
        if(state[pk]>0){state[pk]=0;refresh()}
      })
      firstBtn.setAttribute('aria-label',en?'First page':'第一页')
      firstBtn.title=en?'First page':'第一页'
      const prevBtn=button(foot,en?'Previous':'上一页',()=>{
        if(state[pk]>0){state[pk]--;refresh()}
      })
      const nextBtn=button(foot,en?'Next':'下一页',()=>{
        state[pk]++;refresh()
      })
      nextBtn.className='t-next'
      const lastBtn=button(foot,'»',()=>{
        state[pk]=999999;refresh()
      })
      lastBtn.setAttribute('aria-label',en?'Last page':'最后一页')
      lastBtn.title=en?'Last page':'最后一页'
      const expandBtn=button(foot,'',()=>{
        const dets=[...list.querySelectorAll('details')]
        const openAll=dets.some(d=>!d.open)
        for(const d of dets){d.open=openAll;setOpen(d.getAttribute('data-id'),openAll)}
        syncExpand()
      })
      expandBtn.className='t-expand'
      const expandIco=icon(expandBtn,'expand','t-btn-ico')
      const expandTxt=element(expandBtn,'span')

      const note=element(root,'small',p.footnote??(en?'Each task is counted once; active worker totals are separate. Snapshot only.':'每项任务仅计一次，活跃进程总数单独统计。仅为静态快照。'))
      note.className='t-note'

      function syncExpand(){
        const dets=[...list.querySelectorAll('details')]
        const allOpen=dets.length>0 && dets.every(d=>d.open)
        expandTxt.textContent=allOpen?(en?'Collapse all':'全部收起'):(en?'Expand all':'全部展开')
        expandBtn.setAttribute('aria-expanded',String(allOpen))
        expandIco.style.display=''
      }
      function fillBar(target,rows,activeStatus){
        clear(target)
        for(const k of keys){
          const n=tally(rows,k)
          if(!n)continue
          const seg=element(target,'i')
          seg.className='s-'+k+(activeStatus && activeStatus!=='all' && activeStatus!==k?' off':'')
          seg.style.flex=String(n)
          seg.title=statusLabel[k]+' · '+n
        }
      }
      function renderRow(t,showBot){
        const det=element(list,'details')
        det.className='t-row s-'+t.s
        det.setAttribute('data-id',t.id)
        det.open=openSet().has(t.id)
        det.addEventListener('toggle',()=>{setOpen(t.id,det.open);syncExpand()})

        const sum=element(det,'summary')
        sum.className='t-sum'
        element(sum,'span','#'+t.id).className='t-id'

        const copy=element(sum,'span')
        copy.className='t-copy'
        const top=element(copy,'span')
        top.className='t-top'
        element(top,'span',t.t).className='t-title'
        if(t.r){
          const ref=element(top,'span')
          ref.className='t-ref'
          icon(ref,'ref','t-ref-ico')
          element(ref,'span',t.r)
        }
        const hint=element(copy,'span')
        hint.className='t-hint'
        const outcomeText=t.o||defaultOutcome[t.s]
        if(showBot && t.b){
          element(hint,'b',t.b)
          element(hint,'span',' · '+outcomeText)
        }else{
          hint.textContent=outcomeText
        }

        const pill=element(sum,'span')
        pill.className='t-pill s-'+t.s
        icon(pill,t.s,'t-pill-ico')
        element(pill,'span',statusLabel[t.s])
        icon(sum,'right','t-twist')

        const aside=element(det,'aside')
        aside.className='t-detail'
        const ownerName=t.b||(team?(en?'Unassigned':'未指派'):'')
        if(ownerName || t.w>0 || t.r){
          const info=element(aside,'div')
          info.className='t-info'
          if(ownerName){
            element(info,'span',(en?'Owner: ':'负责人：')).className='t-lbl'
            element(info,'b',ownerName)
          }
          if(t.w>0){
            element(info,'span',(ownerName?' · ':'')+t.w+(en?(t.w===1?' active worker':' active workers'):' 个活跃进程')).className='t-workers'
          }
          if(t.r){
            element(info,'span',(ownerName||t.w>0?' · ':'')+(en?'Ref: ':'关联：')+t.r).className='t-detail-ref'
          }
        }

        if(t.n){
          const pNext=element(aside,'p')
          element(pNext,'span',(en?'Next step: ':'下一步：')).className='t-lbl'
          element(pNext,'span',t.n)
        }
        if(t.e){
          const pEv=element(aside,'p')
          pEv.className='t-ev'
          element(pEv,'span',(en?'Evidence: ':'依据：')).className='t-lbl'
          element(pEv,'span',t.e)
        }
        if(!t.n && !t.e){
          const emptyNote=element(aside,'p',en?'No next step or evidence recorded.':'暂未记录下一步或依据。')
          emptyNote.className='t-ev'
        }
      }

      updates.push(()=>{
        const rosterView=team && state[vk]==='bots'
        let botIdx=-1
        if(team){
          if(Number.isInteger(state[bk]) && state[bk]>=0 && state[bk]<p.roster.length){
            botIdx=state[bk]
          }else if(typeof state[bk]==='string' && state[bk]){
            const found=p.roster.findIndex(b=>b.name.toLowerCase()===state[bk].toLowerCase())
            botIdx=found>=0?found:-1
          }
          if(state[bk]!==botIdx)state[bk]=botIdx
        }
        const selectedBot=botIdx>=0?p.roster[botIdx]:null
        const by=selectedBot?selectedBot.name:''
        const rawQ=state[qk]||''
        const q=rawQ.trim().toLowerCase().replace(/^#/,'')
        if(search.value!==rawQ)search.value=rawQ
        if(team && select.value!==String(botIdx))select.value=String(botIdx)

        const scoped=by?p.tasks.filter(t=>t.b===by):p.tasks
        const base=rosterView?p.tasks:scoped
        const matches=t=>!q||[t.id,t.t,t.b,t.o,t.r,t.n,t.e,statusLabel[t.s]].join(' ').toLowerCase().includes(q)
        const searched=base.filter(matches)

        const needsCount=tally(base,'needs_you')
        flag.className=needsCount>0?'t-flag has-needs':'t-flag'
        flagText.textContent=en?(needsCount+(needsCount===1?' needs you':' need you')):(statusLabel.needs_you+' '+needsCount)

        const openCount=base.filter(t=>t.s!=='done'&&t.s!=='canceled').length
        const workerCount=base.reduce((sum,t)=>sum+t.w,0)
        const botsWithItems=p.roster.filter(b=>p.tasks.some(t=>t.b===b.name)).length
        const pausedBots=p.roster.filter(b=>b.paused).length
        metaLeft.textContent=team
          ?((!rosterView && selectedBot)?(selectedBot.name+(selectedBot.paused?(en?' · paused':' · 已暂停'):''))
            :(en?(botsWithItems+' of '+p.roster.length+' bots with tasks'+(pausedBots?' · '+pausedBots+' paused':'')):(p.roster.length+' 个成员中 '+botsWithItems+' 个有任务'+(pausedBots?' · '+pausedBots+' 个已暂停':''))))
          :(en?(scoped.length+(scoped.length===1?' task':' tasks')):(scoped.length+' 项任务'))
        const taskTotalPrefix=team?(en?(base.length+(base.length===1?' task · ':' tasks · ')):(base.length+' 项任务 · ')):''
        const unassigned=team&&(rosterView||!selectedBot)?base.filter(t=>!t.b.trim()).length:0
        const unassignedText=unassigned?(en?unassigned+' unassigned team-wide · ':unassigned+' 项全队未指派 · '):''
        metaRight.textContent=taskTotalPrefix+unassignedText+(en?(openCount+' open'):(openCount+' 项未完成'))+
          (workerCount>0?(en?(' · '+workerCount+(workerCount===1?' active worker':' active workers')):(' · '+workerCount+' 个活跃进程')):'')

        const showTools=team||p.search||p.tasks.length>p.pageSize
        tools.hidden=!showTools
        select.hidden=!team||rosterView
        rosterBtn.hidden=!team
        rosterBtn.textContent=rosterView?(en?'Show tasks':'查看任务'):(en?'Bots ('+p.roster.length+')':'成员 ('+p.roster.length+')')
        rosterBtn.setAttribute('aria-pressed',String(rosterView))
        search.placeholder=rosterView?(en?'Find a bot':'搜索成员'):(en?'Search tasks, # or owner':'搜索任务、编号或负责人')
        search.setAttribute('aria-label',search.placeholder)

        filters.hidden=rosterView
        if(!rosterView){
          const curStatus=state[sk]
          for(const k of ['all',...keys]){
            const {chip,num}=chips[k]
            const baseCount=tally(base,k)
            const shownCount=tally(searched,k)
            chip.hidden=k!=='all' && baseCount===0 && curStatus!==k
            chip.setAttribute('aria-pressed',String(curStatus===k))
            num.textContent=String(shownCount)
          }
          fillBar(strip,searched,curStatus)
          strip.hidden=searched.length===0
        }else{
          strip.hidden=true
        }

        clear(list)
        if(rosterView){
          const entries=p.roster
            .map((b,idx)=>({b,idx,set:p.tasks.filter(t=>t.b===b.name)}))
            .filter(x=>!q||x.b.name.toLowerCase().includes(q)||(x.b.paused && (en?'paused':'已暂停').includes(q)))
            .sort((a,b)=>tally(b.set,'needs_you')-tally(a.set,'needs_you')||b.set.length-a.set.length||a.b.name.localeCompare(b.b.name))
          const size=10
          const maxPage=Math.max(0,Math.ceil(entries.length/size)-1)
          if(state[pk]>maxPage)state[pk]=maxPage
          const page=state[pk]
          root.setAttribute('data-page',String(page))
          const part=entries.slice(page*size,page*size+size)
          if(!part.length){
            element(list,'div',q?(en?'No matching bots. Press Esc or clear search.':'无匹配成员。按 Esc 或清空搜索框。'):(en?'No bots in this team.':'当前团队暂无成员。')).className='t-empty'
          }else{
            for(const {b,idx,set} of part){
              const row=button(list,'',()=>{
                state[bk]=idx
                state[vk]='items';state[sk]='all';state[qk]='';state[pk]=0
                search.value=''
                refresh()
                ;(list.querySelector('summary')||select).focus?.()
              })
              row.className='t-bot'
              const left=element(row,'span')
              left.className='t-bot-info'
              const titleLine=element(left,'span')
              titleLine.className='t-bot-name'
              element(titleLine,'b',b.name)
              if(b.paused)element(titleLine,'span',en?'Paused':'已暂停').className='t-paused'
              const breakdown=keys.filter(k=>tally(set,k)).map(k=>tally(set,k)+' '+statusLabel[k].toLowerCase()).join(' · ')
              const fallback=b.paused?(en?'Paused · No tasks in this view':'已暂停 · 当前范围无任务'):(en?'No tasks in this view':'当前范围无任务')
              element(left,'span',breakdown||fallback).className='t-hint'
              const mini=element(row,'span')
              mini.className='t-minibar'
              mini.setAttribute('aria-hidden','true')
              fillBar(mini,set,'all')
              element(row,'span',String(set.length)).className='t-bot-count'
              icon(row,'right','t-twist')
            }
          }
          const n=entries.length
          const totalPages=Math.max(1,Math.ceil(n/size))
          readout.textContent=(n>size?(1+page*size)+'–'+Math.min((page+1)*size,n)+(en?' of ':' / '):'')+n+(en?(n===1?' bot':' bots'):' 个成员')
          firstBtn.hidden=lastBtn.hidden=totalPages<=2
          prevBtn.hidden=nextBtn.hidden=n<=size
          firstBtn.disabled=prevBtn.disabled=page<=0
          lastBtn.disabled=nextBtn.disabled=(page+1)*size>=n
          expandBtn.hidden=true
        }else{
          const filtered=searched.filter(t=>state[sk]==='all'||t.s===state[sk])
          const size=p.pageSize
          const maxPage=Math.max(0,Math.ceil(filtered.length/size)-1)
          if(state[pk]>maxPage)state[pk]=maxPage
          const page=state[pk]
          root.setAttribute('data-page',String(page))
          const part=filtered.slice(page*size,page*size+size)
          if(!part.length){
            let msg
            if(q)msg=en?'No matching tasks. Press Esc or clear search.':'无匹配任务。按 Esc 或清空搜索框。'
            else if(selectedBot?.paused)msg=en?(selectedBot.name+' is paused · No tasks in this scope.'):(selectedBot.name+' 已暂停 · 当前范围无任务。')
            else if(selectedBot)msg=en?(selectedBot.name+' has no tasks in this scope.'):(selectedBot.name+' 当前范围无任务。')
            else if(state[sk]!=='all')msg=en?'No tasks with this status.':'该状态下暂无任务。'
            else msg=en?'No tasks in this scope.':'当前范围暂无任务。'
            element(list,'div',msg).className='t-empty'
          }else{
            for(const t of part)renderRow(t,team&&!by)
          }
          const n=filtered.length
          const totalPages=Math.max(1,Math.ceil(n/size))
          readout.textContent=(n>size?(1+page*size)+'–'+Math.min((page+1)*size,n)+(en?' of ':' / '):'')+n+(en?(n===1?' task':' tasks'):' 项任务')
          firstBtn.hidden=lastBtn.hidden=totalPages<=2
          prevBtn.hidden=nextBtn.hidden=n<=size
          firstBtn.disabled=prevBtn.disabled=page<=0
          lastBtn.disabled=nextBtn.disabled=(page+1)*size>=n
          expandBtn.hidden=part.length===0
          syncExpand()
        }
      })
      return
    }
    if(tag==='Checklist'){
      const box=element(parent,'div')
      box.className='stack checklist'
      box.setAttribute('role','group')
      box.setAttribute('aria-label',p.label)
      const header=element(box,'div')
      header.className='row'
      element(header,'b',p.label)
      const count=element(header,'span')
      count.setAttribute('role','status')
      const rows=p.items.map((text,i)=>{
        const row=element(box,'label')
        const check=element(row,'input')
        check.type='checkbox'
        element(row,'span',text)
        check.onchange=()=>{
          const bits=state[p.key]
          state[p.key]=bits.slice(0,i)+Number(check.checked)+bits.slice(i+1)
          refresh()
        }
        return {row,check}
      })
      const only=p.key+'pending'
      const tools=element(box,'div')
      tools.className='row'
      const filter=button(tools,en?'Pending only':'只看未完成',()=>{state[only]=!state[only];refresh()})
      button(tools,en?'Reset list':'重置清单',()=>{state[p.key]=initial[p.key];state[only]=false;refresh()})
      updates.push(()=>{
        const bits=state[p.key],done=bits.replaceAll('0','').length
        count.textContent=(en?'Done ':'已完成 ')+done+' / '+bits.length+' · '+Math.round(100*done/bits.length)+'%'
        filter.setAttribute('aria-pressed',String(!!state[only]))
        rows.forEach(({row,check},i)=>{
          check.checked=bits[i]==='1'
          row.hidden=state[only] && check.checked
        })
      })
      return
    }
    if(tag==='Comparison'){
      const box=element(parent,'div')
      box.className='stack pairs'
      const header=element(box,'div')
      header.className='row'
      element(header,'b',p.label)
      const changed=p.rows.filter(([,a,b])=>a!==b).length
      element(header,'small',(en?'Changed ':'差异 ')+changed+' / '+p.rows.length)
      if(changed && changed<p.rows.length){
        const filter=button(header,en?'Differences only':'只看差异',()=>{state[p.key]=!state[p.key];refresh()})
        updates.push(()=>filter.setAttribute('aria-pressed',String(!!state[p.key])))
      }
      for(const [label,a,b] of p.rows){
        const row=element(box,'div')
        row.className=a===b?'pair':'pair changed'
        const title=element(row,'div')
        title.className='row'
        element(title,'b',p.columns[0]+' · '+label)
        let note=a===b?(en?'Same':'相同'):(en?'Different':'不同')
        const decimal=/^[+-]?(?:0|[1-9]\d*)(?:\.\d+)?$/
        if(p.delta && a!==b && decimal.test(a) && decimal.test(b)){
          const diff=Number(b)-Number(a)
          if(diff && Math.max(Math.abs(a),Math.abs(b),Math.abs(diff))<=Number.MAX_SAFE_INTEGER)
            note='Δ '+(diff>0?'+':'')+format(diff)
        }
        element(title,'small',note)
        const cells=element(row,'div')
        cells.className='grid'
        for(const [i,value] of [a,b].entries()){
          const cell=element(cells,'div')
          element(cell,'small',p.columns[i+1])
          element(cell,'p',value)
        }
        if(a===b)updates.push(()=>row.hidden=!!state[p.key])
      }
      return
    }
    if(tag==='Table'){
      const box=element(parent,'div')
      box.className='comparison'
      const filter=p.filter && element(box,'input')
      const scroll=element(box,'div')
      scroll.className='scroll'
      const table=element(scroll,'table')
      element(table,'caption',p.label)
      const head=element(element(table,'thead'),'tr')
      for(const col of p.columns)element(head,'th',col).scope='col'
      const body=element(table,'tbody')
      const rows=p.rows.map(cells=>{
        const row=element(body,'tr')
        cells.forEach((v,i)=>element(row,i?'td':'th',v))
        return row
      })
      if(filter){
        filter.type='search'
        filter.placeholder=en?'Filter rows':'筛选行'
        filter.setAttribute('aria-label',filter.placeholder+' · '+p.label)
        filter.oninput=()=>rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(filter.value.trim().toLowerCase()))
      }
      if(p.active!==undefined)updates.push(()=>{
        const active=read(p.active)
        rows.forEach((row,i)=>row.classList.toggle('selected',i+1===active))
      })
      return
    }
    if(tag==='Toggle'){
      const el=button(parent,p.label,()=>set(p.bind,1-state[p.bind]))
      el.setAttribute('role','switch')
      updates.push(()=>{
        el.setAttribute('aria-checked',String(!!state[p.bind]))
        el.textContent=p.label+' · '+(state[p.bind]?(en?'On':'开'):(en?'Off':'关'))
      })
      return
    }
    if (tag==='Slider') {
      const row=element(parent,'div')
      row.className='control'
      const label=element(row,'label')
      element(label,'span',p.label)
      const output=element(label,'output')
      const input=element(label,'input')
      Object.assign(input,{type:'range',min:p.min,max:p.max,step:p.step})
      if(p.ticks){
        const ticks=element(label,'span')
        ticks.className='ticks'
        ticks.setAttribute('aria-hidden','true')
        // Use evenly spaced, selectable ticks without changing the slider's precision.
        const steps=Math.round((p.max-p.min)/p.step)
        let intervals=Math.min(steps,7)
        while(steps%intervals)intervals--
        for(let i=0;i<=intervals;i++) element(ticks,'span',format(p.min+i*(steps/intervals)*p.step))
      }
      input.setAttribute('aria-label',p.label)
      input.oninput=()=>{
        players.forEach(stop=>stop())
        set(p.bind,input.valueAsNumber)
      }
      updates.push(()=>{
        input.value=state[p.bind]
        output.value=format(state[p.bind])+(p.unit??'')
        input.setAttribute('aria-valuetext',output.value)
      })
      if (p.play) playback(row,p)
      return
    }
    if (tag==='Choice' || tag==='Tabs') {
      const tabs=tag==='Tabs'
      const key=tabs?p.key:p.bind
      if(tabs)element(parent,'b',p.label)
      const nav=element(parent,'div')
      nav.className=tabs?'grid categories':'options'
      nav.setAttribute('role','group')
      nav.setAttribute('aria-label',p.label)
      p.options.forEach((label,i)=>{
        const btn=button(nav,label,()=>{
          if(!tabs)return set(key,i)
          state[key]=i
          refresh()
        })
        updates.push(()=>btn.setAttribute('aria-pressed',String(state[key]===i)))
        if(tabs){
          const panel=element(parent,'div')
          panel.className='show'
          panel.setAttribute('role','group')
          panel.setAttribute('aria-label',label)
          build(panel,children[i])
          updates.push(()=>panel.hidden=state[key]!==i)
        }
      })
      return
    }
    if (tag==='Button') {
      const btn=button(parent,p.label,()=>set(p.bind,read(p.value)))
      updates.push(()=>btn.disabled=!Number.isFinite(read(p.value)))
      return
    }
    if (tag==='Reset') {
      button(parent,p.label??(en?'Reset':'重置'),()=>{
        players.forEach(stop=>stop())
        Object.assign(state,initial)
        refresh()
      })
      return
    }
    if (tag==='Metric') {
      const box=element(parent,'div')
      box.className='metric'
      element(box,'small',p.label)
      const strong=element(box,'strong')
      bindText(strong,p.value,p.unit)
      if (p.color!==undefined) updates.push(()=>strong.style.color=color(read(p.color)))
      return
    }
    if (tag==='Plot') return drawPlot(parent,p,children,{element,updates,read,state,set,format,color,evaluate,drag,cleanup})
    if (tag==='Diagram') return diagram(parent,p,children)
    if (['Text','Heading','Note','Badge'].includes(tag)) {
      const text=element(parent,({Text:'p',Heading:'h3',Note:'small',Badge:'span'})[tag])
      if(tag==='Badge'){
        text.className='badge'
        updates.push(()=>text.style.setProperty('--ink',color(read(p.color??1))))
      }
      for (const tree of children) bindText(element(text,'span'),tree)
      return
    }
    const math={Math:'math',Sup:'msup',Term:'mrow',Frac:'mfrac'}
    if (Object.hasOwn(math,tag)) {
      if (tag==='Math') {
        parent=element(parent,'div')
        parent.className='formula'
      }
      const block=element(parent,math[tag],undefined,'math')
      for (const child of children) {
        if (child?.tag) build(block,child)
        else bindText(element(block,'mtext',undefined,'math'),child)
      }
      return
    }
    const box=element(parent,tag==='Fold'?'details':'div')
    box.className=tag.toLowerCase()
    if (tag==='Show') updates.push(()=>box.hidden=!read(p.when))
    if (tag==='Fold') element(box,'summary',p.label)
    for (const child of children) build(box,child)
  }
  if (!container) document.title=ui.p.title
  if(!embedded) element(main,'h2',ui.p.title)
  for (const item of ui.children) build(main,item)
  if (ui.p.source) element(main,'footer',ui.p.source)
  const stop=()=>players.forEach(fn=>fn())
  const hide=()=>{if(document.hidden) stop()}
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pagehide',stop)
  refresh()
  if(!embedded && main.querySelectorAll)exportTools(main,en)
  const dispose=()=>{
    stop()
    cleanup.forEach(fn=>fn())
    document.removeEventListener('visibilitychange',hide)
    window.removeEventListener('pagehide',stop)
  }
  return Object.assign(dispose,{state,nested,refresh})
}
return (function client(React,compile,templates,demos,aliases,css,mount,evaluate,drawPlot,drawRelation,registerUpdates,version) {
  function parse(code) {
    if (typeof code!=='string' || new TextEncoder().encode(code).length>131072) throw Error('Invalid figure size')
    const source=code.trim()
    if (source.startsWith('<')) return compile(source)
    const spec=JSON.parse(source)
    if (spec && typeof spec.jsx==='string' && Object.keys(spec).every(k=>k==='jsx'||k==='params'))
      return compile(spec.jsx,spec.params)
    if (!spec || typeof spec.use!=='string' || Object.keys(spec).some(k=>k!=='use' && k!=='params'))
      throw Error('Unknown template')
    const id=Object.hasOwn(aliases,spec.use)?aliases[spec.use]:spec.use
    const key=id.startsWith('basic:')?id.slice(6):id
    if(Object.hasOwn(templates,key)) return compile(templates[key],spec.params)
    // Preserve older messages without listing demos as reusable components.
    if(Object.hasOwn(demos,id)) return compile(demos[id],spec.params)
    throw Error('Unknown template')
  }
  const downloads={visible:true,bars:new Set()}
  try{downloads.visible=localStorage.getItem('dsh-intelligent-ui:downloads')!=='off'}catch{}
  function Figure({code,streaming}) {
    const en=!!document.documentElement?.lang && !document.documentElement.lang.startsWith('zh')
    const ref=React.useRef(null)
    React.useLayoutEffect(()=>{
      if (streaming) return
      const root=ref.current.shadowRoot??ref.current.attachShadow({mode:'open'})
      const style=document.createElement('style')
      style.textContent=css
      const content=document.createElement('section')
      root.replaceChildren(style,content)
      try {
        const dispose=mount(parse(code),evaluate,drawPlot,drawRelation,content,false,undefined,en)
        const bar=content.querySelector('.iui-export')
        bar.hidden=!downloads.visible
        downloads.bars.add(bar)
        return ()=>{downloads.bars.delete(bar);dispose();root.replaceChildren()}
      } catch(e) {
        content.setAttribute('role','status')
        content.textContent=(en?'Unable to display figure · ':'图解未能显示 · ')+String(e.message).slice(0,512)
      }
    },[code,streaming,en])
    return streaming ? React.createElement('span',{role:'status'},en?'Drawing…':'正在生成图解…') :
      React.createElement('div',{ref,'data-intelligent-ui':'',style:{minWidth:0}})
  }
  const name='conversation.chat.markdown.fence'
  return {inject:['slots'],apply(ctx){
    ctx.slots.inject(name,()=>ctx.slots.register({name,key:'intelligent-ui',id:'dsh-intelligent-ui/figure'},Figure))
    ctx.inject?.(['remote','remote.pluginManager'],scope=>registerUpdates(scope,React,version,downloads))
  }}
})(require('react'),compile,templates,{"sun-shadow":"<UI title=\"太阳越低，影子为什么越长？\">\n  <State name=\"angle\" initial={30}/>\n  <Let name=\"a\" value={angle*pi/180}/>\n  <Let name=\"sx\" value={137-103*cos(a)}/>\n  <Let name=\"sy\" value={117-103*sin(a)}/>\n  <Let name=\"length\" value={2*cos(a)/sin(a)}/>\n  <Let name=\"tip\" value={137+31*length}/>\n  <Diagram label=\"上下拖动改变太阳高度，光线经过杆顶落到影子末端\" width={340} height={208} bindY=\"angle\">\n    <Rect x={0} y={179} width={340} height={28} color={1} opacity={0.09}/>\n    <Line x1={0} y1={179} x2={340} y2={179} opacity={0.35}/>\n    <Trace x={137-103*cos((20+55*x)*pi/180)} y={117-103*sin((20+55*x)*pi/180)} color={2} opacity={0.3} stroke={1.5}/>\n    <Line x1={sx} y1={sy} x2={tip} y2={179} color={2} stroke={2}/>\n    <Dot x={sx} y={sy} r={20} opacity={0.12} color={2}/>\n    <Line repeat={12} x1={sx+14*cos(i*pi/6)} y1={sy+14*sin(i*pi/6)} x2={sx+18*cos(i*pi/6)} y2={sy+18*sin(i*pi/6)} stroke={2} color={2}/>\n    <Dot x={sx} y={sy} r={10} color={2}/>\n    <Line x1={137} y1={179} x2={tip} y2={179} stroke={6} color={1}/>\n    <Line x1={137} y1={117} x2={137} y2={179} stroke={5}/>\n    <Dot x={137} y={117} r={4}/>\n    <Dot x={tip} y={179} r={4} color={1}/>\n    <Label x={102} y={149} text=\"杆高 2 m\" size={12}/>\n    <Label x={max(172,(137+tip)/2)} y={194} text=\"影子\" size={12}/>\n    <Label x={259} y={36} text=\"影长（米）\" size={12} opacity={0.8}/>\n    <Label x={259} y={62} text={round(100*length)/100} size={26} color={1}/>\n  </Diagram>\n  <Slider label=\"太阳高度角\" bind=\"angle\" min={20} max={75} unit=\"°\" play/>\n  <Text>阳光越斜，越过杆顶后就要走得越远才会碰到地面。</Text>\n  <Grid><Button label=\"影长等于杆高\" bind=\"angle\" value={45}/><Reset/></Grid>\n  <Fold label=\"影长怎么算？\"><Math>影长 = 2 × cos({angle}°) / sin({angle}°)</Math><Text>假设地面水平、杆子直立，太阳光线平行。</Text></Fold>\n</UI>\n","break-even":"<UI title=\"按次付费还是办月卡？\" source=\"示例价格 · 月卡不限次，每月最多比较 12 次。\">\n  <State name=\"price\" initial={30}/>\n  <State name=\"pass\" initial={180}/>\n  <State name=\"visits\" initial={7}/>\n  <Let name=\"saving\" value={price*visits-pass}/>\n  <Text>{saving===0?'两者持平。':saving>0?'月卡更划算。':'按次更划算。'}本月相差 {abs(saving)} 元。</Text>\n  <Plot xMin={0} xMax={12} yMin={0} yMax={600} xLabel=\"每月到店次数\" yLabel=\"总费用（元）\" bind=\"visits\">\n    <Curve label=\"按次\" y={price*x}/>\n    <Curve label=\"包月\" y={pass}/>\n  </Plot>\n  <Slider label=\"每月到店\" bind=\"visits\" min={0} max={12} unit=\" 次\"/>\n  <Grid>\n    <Slider label=\"单次\" bind=\"price\" min={10} max={50} unit=\" 元\"/>\n    <Slider label=\"月卡\" bind=\"pass\" min={100} max={300} step={5} unit=\" 元\"/>\n  </Grid>\n  <Box>\n    <Text>月卡从第 {floor(pass/price)+1} 次开始省钱。</Text>\n    <Math>持平次数 = <Frac><Term>{pass}</Term><Term>{price}</Term></Frac> ≈ {round(100*pass/price)/100}</Math>\n  </Box>\n  <Reset/>\n</UI>\n","wave":"<UI title=\"圆周运动为什么能画出正弦波？\" source=\"示意图 · 半径为 1。拖动角度，或点播放观察一整圈。\">\n  <State name=\"angle\" initial={45}/>\n  <State name=\"mode\" initial={0}/>\n  <Let name=\"r\" value={angle*pi/180}/>\n  <Let name=\"v\" value={mode===0?sin(r):cos(r)}/>\n  <Let name=\"px\" value={108+78*cos(r)}/>\n  <Let name=\"py\" value={106-78*sin(r)}/>\n  <Let name=\"tx\" value={238+330*angle/360}/>\n  <Let name=\"ty\" value={106-78*v}/>\n  <Choice label=\"投影方式\" bind=\"mode\" options=\"看高度 · sin|看横坐标 · cos\"/>\n  <Legend><Key mark=\"dot\" color={2} label=\"圆周上的点\"/><Key mark=\"line\" color={1} label=\"投影值与波形\"/></Legend>\n  <Diagram label=\"左侧粗线是坐标轴上的投影。右侧竖线标出当前角度，实色曲线表示已经走过的部分，浅色曲线补全一个周期。\" width={600} height={228}>\n    <Line x1={15} y1={106} x2={200} y2={106} opacity={0.3}/>\n    <Line x1={108} y1={15} x2={108} y2={197} opacity={0.3}/>\n    <Trace x={108+78*cos(2*pi*x)} y={106-78*sin(2*pi*x)} stroke={2} opacity={0.4}/>\n    <Trace x={108+26*cos(r*x)} y={106-26*sin(r*x)} stroke={3} color={2}/>\n    <Line x1={108} y1={106} x2={px} y2={py} stroke={3} color={2}/>\n    <Line x1={px} y1={py} x2={mode===0?108:px} y2={mode===0?py:106} opacity={0.55} stroke={2}/>\n    <Line x1={108} y1={106} x2={mode===0?108:px} y2={mode===0?py:106} color={1} stroke={5}/>\n    <Dot x={108} y={106} r={4}/>\n    <Line x1={238} y1={28} x2={568} y2={28} opacity={0.15}/>\n    <Line x1={238} y1={184} x2={568} y2={184} opacity={0.15}/>\n    <Line x1={238} y1={106} x2={568} y2={106} opacity={0.4}/>\n    <Line x1={238} y1={28} x2={238} y2={184} opacity={0.4}/>\n    <Line x1={tx} y1={28} x2={tx} y2={184} opacity={0.45}/>\n    <Trace x={238+330*x} y={106-78*(mode===0?sin(x*2*pi):cos(x*2*pi))} stroke={3} color={1} opacity={0.25}/>\n    <Trace x={238+(tx-238)*x} y={106-78*(mode===0?sin(x*r):cos(x*r))} stroke={4} color={1}/>\n    <Line x1={px} y1={py} x2={tx} y2={ty} color={1} stroke={2} opacity={mode===0?0.55:0}/>\n    <Dot x={px} y={py} color={2} r={7}/>\n    <Dot x={tx} y={ty} color={1} r={7}/>\n    <Label x={218} y={28} text=\"1\" size={18}/>\n    <Label x={218} y={184} text=\"−1\" size={18}/>\n    <Label x={108} y={212} text=\"单位圆\" size={19}/>\n    <Label x={238} y={212} text=\"0°\" size={18}/>\n    <Label x={403} y={212} text=\"180°\" size={18}/>\n    <Label x={568} y={212} text=\"360°\" size={18}/>\n  </Diagram>\n  <Slider label=\"旋转角度\" bind=\"angle\" min={0} max={360} step={1} unit=\"°\" play/>\n  <Box>\n    <Math>{mode===0?'sin':'cos'}({angle}°) ≈ {round(v*1000)/1000}</Math>\n    <Text>{mode===0?'右图把圆上动点的高度按角度依次画出来。':'把横坐标当成右图的高度，就得到余弦波。'}{abs(v)<0.00001?'此处波形经过零点。':v>0?'此时波形在零线上方。':'此时波形在零线下方。'}</Text>\n  </Box>\n  <Grid><Button label=\"转过 90°\" bind=\"angle\" value={(angle+90)%360}/><Reset/></Grid>\n</UI>\n","anchored-arcs":"<UI title=\"三个窗内块读取了哪些窗外阶段？\">\n  <State name=\"focus\" initial={0}/>\n  <Choice label=\"按来源查看\" bind=\"focus\" options=\"全部 6 条|t+8|t+9|t+10\"/>\n  <Legend>\n    <Key mark=\"line\" color={1} label=\"t+8 读取 1 个阶段\"/>\n    <Key mark=\"line\" color={2} label=\"t+9 读取 2 个阶段\"/>\n    <Key mark=\"line\" color={3} label=\"t+10 读取 3 个阶段\"/>\n  </Legend>\n  <Diagram label=\"从左往右读。每条弧线表示一次跨窗读取，线色对应左端的块。交叉处没有连接，选中来源后其余线变淡。\" width={360} height={152}>\n    <Arc repeat={3} from={8+i} to={11+i} rise={82} color={1+i} stroke={2.4} opacity={!focus || focus===i+1?1:0.08}/>\n    <Arc repeat={2} from={9+i} to={11+i} rise={34} color={2+i} stroke={2.4} opacity={!focus || focus===i+2?1:0.08}/>\n    <Arc from={10} to={11} rise={12} color={3} stroke={2.4} opacity={!focus || focus===3?1:0.08}/>\n    <Rect repeat={6} x={5+60*i} y={92} width={50} height={30} color={i<3?i+1:5} opacity={0.12}/>\n    <Dot repeat={6} anchor={8+i} x={30+60*i} y={92} r={3.5} color={i<3?i+1:5}/>\n    <Label repeat={6} x={30+60*i} y={107} size={14} text={\"t+\"+(i+8)}/>\n    <Label x={90} y={140} size={12} text=\"窗内分量块\"/>\n    <Label x={270} y={140} size={12} text=\"窗外接收阶段\"/>\n  </Diagram>\n  <Text>{focus===0?\"6 条边指向 3 个不同阶段。\":focus===1?\"t+8 读取 t+11。\":focus===2?\"t+9 读取 t+11、t+12。\":\"t+10 读取 t+11、t+12、t+13。\"}</Text>\n</UI>\n","summary-card":"<UI title=\"信息卡片\">\n  <Box>\n    <Row><Use id=\"heading\" caption=\"资料整理\"/><Use id=\"badge\" caption=\"已更新\"/><Note>本周</Note></Row>\n    <Grid>\n      <Use id=\"metric\" caption=\"收录条目\" amount={128}/>\n      <Metric label=\"校对完成\" value={94} unit=\"%\" color={1}/>\n    </Grid>\n    <Divider/>\n    <Row><Use id=\"icon\" symbol=\"desktop\"/><Use id=\"entry\" caption=\"本地浏览\" body=\"在当前设备查看资料和备注。\" hint=\"支持离线查看\"/></Row>\n    <Divider/>\n    <Row><Icon name=\"cloud\" color={5}/><Stack><Heading>共享目录</Heading><Note>团队工具 · 示例评分</Note><Stars label=\"便捷度\" value={4.5}/><Text>将审核过的内容提供给其他成员。</Text></Stack></Row>\n  </Box>\n</UI>\n","node-map":"<UI title=\"中心与分支\">\n  <Network layout=\"hub\" label=\"蓝底为中心。每条虚线表示一个模块与中心有关联，不区分方向。\">\n    <Node label=\"工作台\" detail=\"统一入口\"/>\n    <Node label=\"文档\" detail=\"共同编辑\"/><Node label=\"版本\" detail=\"变更记录\"/>\n    <Node label=\"计算\" detail=\"批量任务\"/><Node label=\"提醒\" detail=\"到期通知\"/>\n    <Node label=\"移动端\" detail=\"远程查看\"/><Node label=\"分享\" detail=\"按需授权\"/>\n  </Network>\n  <Divider/>\n  <Network layout=\"layers\" label=\"从上到下沿实线传递任务。三条绿色分支可并行，结果汇集后分给两个出口。\">\n    <Layer><Node label=\"任务入口\" detail=\"统一分配\"/></Layer>\n    <Layer><Node label=\"调度队列\"/></Layer>\n    <Layer><Node label=\"节点 A\" detail=\"清理\" note=\"2 个任务\" color={1}/><Node label=\"节点 B\" detail=\"分类\" note=\"3 个任务\" color={1}/><Node label=\"节点 C\" detail=\"校验\" note=\"1 个任务\" color={1}/></Layer>\n    <Layer><Node label=\"汇集结果\" detail=\"按批次整理\"/></Layer>\n    <Layer><Node label=\"查看明细\"/><Node label=\"生成报告\"/></Layer>\n  </Network>\n</UI>\n","scale-comparison":"<UI title=\"三种比较尺度\">\n  <Box>\n    <Heading>数量对比</Heading>\n    <Grid><Metric label=\"总计\" value={126}/><Metric label=\"最大一组\" value={72}/></Grid>\n    <Band label=\"第一组\" value={72} max={72} color={5} inline/>\n    <Band label=\"第二组\" value={42} max={72} color={5} inline/>\n    <Band label=\"第三组\" value={12} max={72} color={5} inline/>\n    <Note>以最大一组为满条，条长表示数量。</Note>\n  </Box>\n  <Stack>\n    <Heading>连续评分</Heading>\n    <Use id=\"progress\" caption=\"可读性\" amount={4.5} total={5}/>\n    <Note>实色长度代表评分，允许半分。</Note>\n  </Stack>\n  <Stack>\n    <Heading>分段等级</Heading>\n    <Band label=\"优先级\" value={4} max={5} cells={5} rating=\"高\" slim/>\n    <Note>从左向右每段代表一级，当前为第四级。</Note>\n  </Stack>\n</UI>\n","stage-list":"<UI title=\"阶段与说明\">\n  <State name=\"count\" initial={2}/>\n  <Slider bind=\"count\" label=\"完成阶段数\" min={0} max={4} ticks/>\n  <Steps done={count}>\n    <Use id=\"entry\" caption=\"收集\" body=\"明确范围，记录候选材料。\" hint=\"先确认来源\"/>\n    <Use id=\"entry\" caption=\"整理\" body=\"合并重复项，保留差异。\" hint=\"标出缺失项\"/>\n    <Use id=\"entry\" caption=\"验证\" body=\"检查数据和边界情况。\" hint=\"保留复核记录\"/>\n    <Use id=\"entry\" caption=\"交付\" body=\"生成清单与摘要。\" hint=\"注明适用范围\"/>\n  </Steps>\n  <Note>勾号代表完成，竖线表示先后顺序。</Note>\n</UI>\n","matrix-sum":"<UI title=\"分层与组合\">\n  <Box>\n    <Row>\n      <Use id=\"matrix\" caption=\"整体\" pattern=\"1111|1111|1111|1111\" depth={4}/>\n      <Heading>=</Heading>\n      <Matrix label=\"分量一\" pattern=\"0230|1204|1034|0230\"/>\n      <Heading>+</Heading>\n      <Matrix label=\"分量二\" pattern=\"1204|1034|0230|1204\"/>\n    </Row>\n    <Legend><Key color={1} label=\"第一列\"/><Key color={2} label=\"第二列\"/><Key color={3} label=\"第三列\"/><Key color={4} label=\"第四列\"/><Key mark=\"empty\" label=\"未选中\"/></Legend>\n    <Note>左侧叠层表示多层结构，右侧按列标色。等号与加号仅示意分解形式，省略其他分量。</Note>\n  </Box>\n</UI>\n","linked-controls":"<UI title=\"参数联动与覆盖\">\n  <State name=\"level\" initial={4}/><State name=\"size\" initial={576}/>\n  <Let name=\"copies\" value={level+1}/>\n  <Let name=\"total\" value={copies*size}/>\n  <Box>\n    <Heading>重复次数</Heading>\n    <Choice bind=\"level\" label=\"重复次数\" options=\"1|2|3|4|5\"/>\n    <Slider label=\"每次选取数量\" bind=\"size\" min={144} max={576} step={144} ticks/>\n    <Metric label=\"选取总次数（含重复）\" value={total}/>\n    <Band label=\"完全重叠\" value={size} max={6336} fraction percent/>\n    <Band label=\"部分重叠（示例）\" value={(size+total)/2} max={6336} fraction percent/>\n    <Band label=\"互不重叠\" value={total} max={6336} fraction percent/>\n    <Note>实色表示不同位置的覆盖比例，灰色表示未覆盖。中间一行取两端的平均值，仅供演示。互不重叠要求可以自由选择位置。</Note>\n  </Box>\n</UI>\n"},{"window-overlap":"interval-relation","area-ratio":"ratio-product"},"*{box-sizing:border-box}\n:host{\n  --bg:var(--background,#fff);--fg:var(--foreground,#202631);--sub:var(--muted-foreground,#596574);\n  --surface:var(--muted,#f4f6f8);--rule:var(--border,#dfe4ea);--tone:var(--chart-1,#087a77);\n  --empty:color-mix(in srgb,var(--fg) 14%,transparent);\n  --corner:var(--radius,14px);margin:0;background:var(--bg);color:var(--fg);\n  font:14px/1.55 var(--font-sans,system-ui,sans-serif);font-variant-numeric:tabular-nums;overflow-wrap:anywhere\n}\n[hidden]{display:none!important}\nsection,.box,.show,.grid,.fold[open]{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}\n:is(main,section,.show)>:is(.flow,figure,.plot,.grid,.box,.row,.steps)\n  +:is(.flow,figure,.plot,.grid,.box,.row,.steps){margin-block-start:1em}\nh2,p{margin:0}\nh2{font-size:17px;line-height:1.4}\n.grid{grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr));gap:10px}\n.grid:has(>.metric:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}\n.box,.metric{background:var(--surface);border-radius:var(--corner);padding:16px}\nsmall,footer,.legend,.plot text{color:var(--sub);font-size:12px}\nstrong{display:block;font-weight:600;letter-spacing:-.03em;font-size:clamp(19px,4vw,25px)}\n.formula{overflow-x:auto;text-align:center;padding-block:6px}\nmath{font-size:1.3em;math-style:normal}\nmtext{white-space:pre;font-family:Georgia,serif}\n.control,.options,.legend,.legend>span{display:flex;gap:8px;align-items:center}\n.options,.legend{flex-wrap:wrap}\n.legend{gap:6px 20px;margin-bottom:10px}\n.legend b{color:var(--fg)}\n.legend i{width:10px;height:10px;border-radius:50%}\n.plot .legend>span:nth-child(even) i{border-radius:2px}\n.keys{margin:0;color:var(--fg);gap:6px 16px;font-size:13px}\n.keys>span{max-width:100%;gap:6px}\n.keys i{flex:none;border-radius:2px;width:13px;height:11px}\n.keys .empty{background:var(--empty)}\n.keys .dot{width:10px;height:10px;border-radius:50%}\n.keys .line{width:22px;height:3px}\n.keys .rule{width:3px;height:15px}\nlabel{flex:1;min-width:0;display:grid;grid-template-columns:1fr auto;gap:3px 8px}\noutput{font-weight:650}\ninput{width:100%;margin:0;height:24px;accent-color:var(--tone);grid-column:1/-1;cursor:pointer}\nbutton{cursor:pointer;max-width:100%;padding:7px 15px;background:var(--bg);color:var(--fg);\n  border:1px solid var(--rule);border-radius:999px;font:inherit;font-size:13px;justify-self:start}\n.box .metric{background:color-mix(in srgb,var(--fg) 6%,var(--surface))}\n.grid>button{width:100%}\nbutton:disabled{opacity:.5;cursor:default}\nbutton:hover,summary:hover{background:var(--accent,#eef1f7);color:var(--accent-foreground,#19202a)}\nbutton[aria-pressed=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}\n:focus-visible{outline:2px solid var(--ring,#4267d9);outline-offset:2px}\nfigure{margin:0;min-width:0}\nfigcaption{margin-top:6px;font-size:13px}\nfigure>svg,.plot>svg{display:block;width:100%;height:auto}\n.plot text{fill:currentColor;font-size:11px}\n.plot .guide{stroke:var(--rule)}\n.pick{touch-action:pan-y;cursor:crosshair;user-select:none}\n.band>div,.nodes{display:flex;gap:6px;justify-content:space-between;align-items:baseline}\n.band>div:first-child{flex-wrap:wrap;row-gap:2px}\n.band b{font-weight:600}\n.band .track{margin-top:6px;gap:clamp(1px,.28vw,3px)}\n.band i{flex:1;height:18px;border-radius:3px;\n  background:linear-gradient(to right,var(--empty) var(--start),var(--ink) var(--start) var(--fill),var(--empty) var(--fill))}\n.band i:only-child{height:10px;border-radius:6px}\n.flow{font-size:13px;text-align:center;line-height:1.4}\n.nodes{align-items:stretch;justify-content:center;gap:0}\n.nodes span,.junction,.flow li{\n  padding:9px 4px;border:1px solid color-mix(in srgb,var(--ink) 48%,var(--rule));\n  background:color-mix(in srgb,var(--ink) 8%,var(--bg));border-radius:9px}\n.nodes span{flex:1;min-width:0;margin-inline:3px;display:grid;place-content:center}\n.nodes span:only-child,.flow li{padding-inline:14px;max-width:100%;flex:none}\n.nodes .off{background:transparent;border-color:var(--rule);border-style:dashed;color:var(--sub)}\n.flow svg{display:block;width:100%;height:40px}\n.flow path{fill:none;stroke:var(--ink);stroke-width:1.8;vector-effect:non-scaling-stroke;stroke-linejoin:round}\n.junction{width:fit-content;max-width:100%;margin:auto;min-width:40px;font-size:17px;font-weight:600;padding:6px 12px;border-radius:24px}\n.flow ol{margin:0;padding:0;list-style:none;display:flex;justify-content:center;gap:24px}\n.flow li{position:relative;display:grid;align-items:center;flex:1;min-width:0;padding-inline:5px}\n.flow li+li:before{content:'→';position:absolute;right:100%;width:24px;color:var(--ink)}\n.flow{container-type:inline-size}\n.nodes span,.flow ol:not(:has(li:nth-child(6))) li{min-height:clamp(40px,8cqi,68px)}\n.flow ol:has(li:nth-child(6)){flex-direction:column;gap:21px}\n.flow ol:has(li:nth-child(6)) li+li:before{content:'↓';bottom:100%;left:calc(50% - 12px);line-height:21px}\n@container (max-width:520px){\n  .flow ol{flex-direction:column;gap:21px}\n  .flow li+li:before{content:'↓';bottom:100%;left:calc(50% - 12px);line-height:21px}\n}\ndetails{border-top:1px solid var(--rule)}\nsummary{padding:10px 0;cursor:pointer;font-weight:550}\ndetails[open]>*+*{margin-top:10px}\n@container (max-width:340px){.grid{grid-template-columns:repeat(auto-fit,minmax(min(118px,100%),1fr))}\n  .grid:has(>.metric:nth-child(3):last-child){grid-template-columns:1fr}\n}\n\n.stack{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:5px}\n.row{display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap}\n.row>*{min-width:0;max-width:100%}\n.row>.stack{flex:1 1 132px}\n.row>.matrix{flex:1 1 56px}\n.row>small:last-child{margin-left:auto}\nhr{border:0;border-top:1px solid var(--rule);margin:0;width:100%}\nh3{margin:0;font-weight:650;font-size:16px;line-height:1.35}\n.badge{font-size:12px;font-weight:600;border-radius:20px;padding:2px 9px;width:fit-content;\n color:color-mix(in srgb,var(--ink) 70%,var(--fg));background:color-mix(in srgb,var(--ink) 14%,transparent)}\n.symbol{width:23px;height:23px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;align-self:flex-start}\n.thumbnail{width:min(28%,118px);height:auto;max-height:100px;object-fit:contain;border-radius:10px}\n.stars,.ticks{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:13px}\n.stars span:nth-child(2){font-size:16px;color:transparent;background:linear-gradient(to right,var(--ink) var(--fill),var(--empty) var(--fill));background-clip:text}\n.ticks{grid-column:1/-1;justify-content:space-between;color:var(--sub);font-size:11px}\n.band.inline{display:grid;align-items:center;grid-template-columns:minmax(0,30%) 1fr minmax(26px,auto);gap:8px;font-size:13px}\n.band.inline>div:first-child{display:contents}\n.band.inline b{grid-column:3;grid-row:1;text-align:right}\n.band.inline .track{grid-column:2;grid-row:1;margin:0}\n.band.slim i{height:7px;border-radius:4px}\n.steps{list-style:none;margin:0;padding:0}\n.steps li{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:start}\n.steps li+li{margin-top:18px}\n.steps li:not(:last-child):before{content:\"\";position:absolute;top:34px;bottom:-14px;left:16px;border-left:2px solid var(--rule)}\n.steps li>span:first-child{display:grid;place-items:center;border-radius:18px;height:30px;background:var(--empty);font-size:12px}\n.steps li>span.done{background:#087a77;color:white}\nfigure:has(>.network){container-type:inline-size;width:100%}\n.network{position:relative;isolation:isolate;display:grid;gap:clamp(30px,6cqi,48px);font-size:13px;text-align:center;line-height:1.35}\n.network:not(:has(>div:nth-of-type(4))) .vertex{min-height:clamp(44px,10cqi,80px)}\n.network svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;stroke:var(--sub);stroke-width:1.5;fill:none}\n.network.layers>div{display:flex;gap:clamp(7px,2cqi,16px);justify-content:center}\n.vertex{min-width:0;display:grid;gap:3px;align-content:center;padding:10px 4px;border-radius:10px;border:1px solid color-mix(in srgb,var(--ink) 65%,var(--rule));background:color-mix(in srgb,var(--ink) 9%,var(--surface))}\n.layers .vertex{flex:1;max-width:62%}\n.network.hub{grid-template-columns:repeat(3,minmax(0,1fr));gap:5%;align-items:center}\n.hub>div:not(.vertex){display:grid;gap:24px}\n.hub path{stroke-dasharray:5 4}\n.hub>.vertex,.layers>div:first-of-type>.vertex:only-child{background:#275dd0;color:white;border:0}\n.hub>.vertex small,.layers>div:first-of-type>.vertex:only-child small{color:inherit}\n.matrix{text-align:center}\n.matrix>div{position:relative;aspect-ratio:1;max-width:170px;margin:auto}\n.matrix>div>div{position:absolute;display:grid;gap:2px}\n.matrix i{border-radius:2px}\n.matrix>div:has(>div+div)>div{gap:1px;border:1px solid var(--sub)}\n.matrix>div:has(>div+div) i{border-radius:0}\n\n.plane{position:relative;touch-action:none;margin:6px;aspect-ratio:2.3;background:repeating-linear-gradient(to right,var(--rule) 0 1px,transparent 1px 10%);border:1px solid var(--rule)}\n.plane>div{position:absolute;bottom:0;left:0;background:color-mix(in srgb,var(--ink) 28%,transparent);border:1px solid var(--ink)}\n.plane>div:after{content:\"\";position:absolute;right:-6px;top:-6px;width:11px;height:11px;border-radius:50%;background:var(--ink)}\n\n.scroll{overflow-x:auto;min-width:0}\n.comparison{min-width:0}\n.comparison input{height:34px;padding:6px 10px;background:var(--bg);color:var(--fg);border:1px solid var(--rule);border-radius:8px;cursor:text}\n.comparison table{width:100%;border-collapse:collapse;font-size:13px}\n.comparison caption{text-align:start;padding:8px 0;font-weight:600}\n.comparison :is(td,th){padding:7px 10px;border-bottom:1px solid var(--rule);text-align:start;min-width:5em}\n.comparison thead,.comparison .selected{background:var(--surface)}\n.comparison .selected{box-shadow:inset 3px 0 var(--tone);font-weight:600}\nbutton[role=switch][aria-checked=true]{background:#15645f;color:white;border-color:#15645f}\n\n:where(main,section):has(>.iui-export){position:relative}\n:where(main,section):has(>.iui-export)>h2{padding-inline-end:94px}\n.iui-export{position:absolute;right:6px;top:6px;display:flex;gap:4px;opacity:.4;z-index:2}\n.iui-export:is(:hover,:focus-within){opacity:1}\n.iui-export button{padding:3px 7px;font-size:11px;border-radius:8px;background:var(--surface);color:var(--fg)}\n\n.checklist label{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;background:var(--surface);cursor:pointer}\n.checklist input{flex:none;width:18px;height:18px}\n.checklist input:checked+span{text-decoration:line-through;color:var(--sub)}\n.checklist [role=status],.pairs .row>small{margin-inline-start:auto;color:var(--sub)}\n.categories button{overflow-wrap:anywhere}\n.categories{grid-template-columns:repeat(auto-fit,minmax(min(112px,100%),1fr));gap:6px}\n.pair{padding:10px 12px;background:var(--surface);border-radius:9px;border-inline-start:3px solid transparent}\n.pair.changed{border-color:var(--tone)}\n.pair .grid{grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));margin-top:4px}\n\nmain:has(>.tracker),section:has(>.tracker){gap:6px}\n.tracker{container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:6px;font-size:13px;line-height:1.4;\n  --t-needs:var(--fg);--t-prog:var(--fg);--t-wait:var(--fg);--t-plan:var(--fg);--t-done:var(--fg);--t-cancel:var(--sub);\n  --t-mono:var(--font-mono,ui-monospace),Consolas,monospace}\n@supports(color:color-mix(in oklab,black,white)){\n  .tracker{--t-needs:color-mix(in oklab,var(--fg) 65%,#e77a31);--t-prog:color-mix(in oklab,var(--fg) 65%,#5187ec);\n    --t-wait:color-mix(in oklab,var(--fg) 65%,#d99031);--t-plan:color-mix(in oklab,var(--fg) 65%,#9276de);\n    --t-done:color-mix(in oklab,var(--fg) 65%,#2baf7a)}\n}\n.tracker svg{width:14px;height:14px;flex:none;display:block;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n.tracker .s-needs_you{--ink:var(--t-needs)}.tracker .s-in_progress{--ink:var(--t-prog)}.tracker .s-waiting{--ink:var(--t-wait)}\n.tracker .s-planned{--ink:var(--t-plan)}.tracker .s-done{--ink:var(--t-done)}.tracker .s-canceled{--ink:var(--t-cancel)}.tracker .s-all{--ink:var(--fg)}\n.t-head{display:flex;align-items:center;justify-content:space-between;gap:4px 10px;flex-wrap:wrap}\n.t-scope,.t-head-meta,.t-flag,.t-meta,.t-tools,.t-filters,.t-top,.t-pill,.t-info,.t-foot,.t-bot-name{display:flex;align-items:center}\n.t-scope{gap:6px;font-size:12.5px;font-weight:550;color:var(--sub);min-width:0}\n.t-scope .t-ico{width:15px;height:15px}\n.t-head-meta{gap:8px;flex-wrap:wrap;margin-left:auto}\n.t-flag{gap:5px;font-size:11.5px;font-weight:600;color:var(--sub);padding:2px 8px;border-radius:6px;border:1px solid var(--rule);background:var(--surface);white-space:nowrap}\n.t-flag.has-needs{color:var(--t-needs);border-color:color-mix(in srgb,var(--t-needs) 40%,var(--rule));background:color-mix(in srgb,var(--t-needs) 10%,transparent)}\n.t-stamp{font-size:11.5px;color:var(--sub);white-space:nowrap}\n.t-meta{justify-content:space-between;flex-wrap:wrap;gap:4px 10px;font-size:11.5px;color:var(--sub)}\n.t-partial{font-size:11.5px;font-weight:550;color:var(--t-wait);padding:4px 8px;border-radius:6px;border:1px dashed color-mix(in srgb,var(--t-wait) 45%,var(--rule));background:color-mix(in srgb,var(--t-wait) 8%,transparent)}\n.t-tools{gap:6px;flex-wrap:wrap}\n.tracker .t-select,.tracker .t-search,.tracker .t-roster-btn{background:var(--bg);color:var(--fg);border:1px solid var(--rule);border-radius:7px;height:31px;padding:4px 8px;font:inherit;font-size:12px;min-width:0}\n.tracker .t-select{flex:1 1 120px;max-width:220px;cursor:pointer}\n.tracker .t-search{flex:2 1 140px;width:0;cursor:text}\n.tracker .t-roster-btn{flex:none;display:inline-flex;align-items:center;font-weight:550;white-space:nowrap}\n.tracker .t-roster-btn:hover{background:var(--surface);color:var(--fg)}\n.tracker .t-roster-btn[aria-pressed=true]{background:var(--surface);color:var(--fg);border-color:var(--fg)}\n.t-filters{gap:4px;flex-wrap:wrap}\n.tracker button.t-chip{display:inline-flex;align-items:center;gap:5px;min-height:29px;padding:3px 8px;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--sub);font-size:12px;font-weight:550;white-space:nowrap}\n.tracker button.t-chip:hover{background:var(--surface);color:var(--fg)}\n.tracker button.t-chip .t-chip-ico{color:var(--ink)}\n.tracker button.t-chip .t-num{font-size:11px;font-weight:620;line-height:16px;min-width:17px;padding:0 4px;border-radius:5px;text-align:center;background:color-mix(in srgb,currentColor 11%,transparent)}\n.tracker button.t-chip[aria-pressed=true]{background:var(--surface);color:var(--fg);border-color:var(--fg);font-weight:650}\n.tracker button.t-chip[aria-pressed=true]:not(.s-all){border-color:var(--ink);background:color-mix(in srgb,var(--ink) 10%,var(--bg));color:var(--fg)}\n.t-strip{display:flex;gap:3px;height:5px}\n.t-strip i,.t-minibar i{background:var(--ink);border-radius:2px;transition:opacity .14s}\n.t-strip i.s-planned,.t-minibar i.s-planned{background:repeating-linear-gradient(90deg,var(--ink) 0 4px,transparent 4px 6px)}\n.t-strip i.s-waiting,.t-minibar i.s-waiting{background:repeating-linear-gradient(135deg,var(--ink) 0 3px,color-mix(in srgb,var(--ink) 45%,var(--bg)) 3px 6px)}\n.t-strip i.s-canceled,.t-minibar i.s-canceled{background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 5px)}\n.t-strip i.off{opacity:.18}\n.t-list{display:grid;grid-template-columns:minmax(0,1fr)}\n.tracker details.t-row{border-top:0;border-bottom:1px solid var(--rule);margin:0}\n.tracker details.t-row:first-child{border-top:1px solid var(--rule)}\n.tracker details.t-row[open]>*+*{margin-top:0}\n.tracker summary.t-sum{list-style:none;display:grid;grid-template-columns:minmax(44px,max-content) minmax(0,1fr) auto 14px;align-items:center;gap:8px;padding:9px 4px;border-radius:6px;font-weight:400}\n.tracker summary.t-sum:hover,.tracker summary.t-sum:focus-visible{background:var(--surface);color:var(--fg)}\n.tracker summary.t-sum:hover .t-ref,.tracker summary.t-sum:focus-visible .t-ref{background:var(--bg)}\n.tracker summary.t-sum::-webkit-details-marker{display:none}\n.t-id{font:500 12px/1.25 var(--t-mono);color:var(--sub);text-align:left;max-width:18ch;overflow-wrap:anywhere;word-break:break-word}\n.t-copy{display:grid;min-width:0;gap:2px}\n.t-top{gap:6px 8px;flex-wrap:wrap;min-width:0}\n.t-title{font-size:13.5px;font-weight:620;line-height:1.35;color:var(--fg);overflow-wrap:anywhere}\n.t-ref{font:500 11px/1.3 var(--t-mono);color:var(--sub);display:inline-flex;align-items:center;gap:3px;padding:1px 5px;border-radius:4px;border:1px solid var(--rule);background:var(--surface);max-width:100%;overflow-wrap:anywhere}\n.t-ref .t-ref-ico{width:11px;height:11px}\n.t-hint{font-size:12px;line-height:1.4;color:var(--sub);overflow-wrap:anywhere}\n.t-hint b{color:var(--fg);font-weight:600}\n.t-pill{justify-self:end;gap:5px;font-size:11.5px;font-weight:600;line-height:1.3;color:var(--ink);border-radius:6px;padding:3px 7px;white-space:nowrap;border:1px solid color-mix(in srgb,var(--ink) 35%,var(--rule));background:color-mix(in srgb,var(--ink) 9%,transparent)}\n.t-pill.s-needs_you{border-width:1.5px}\n.t-pill.s-waiting{border-style:dotted}\n.t-pill.s-planned,.t-pill.s-canceled{border-style:dashed}\n.t-pill .t-pill-ico{width:13px;height:13px}\n.t-twist{width:14px;height:14px;color:var(--sub);transition:transform .14s}\n.tracker details.t-row[open] .t-twist{transform:rotate(90deg)}\n.t-detail{margin:0 16px 10px 54px;border-left:2px solid var(--ink);padding:2px 0 2px 11px;font-size:12px;line-height:1.5;display:grid;gap:4px}\n.t-detail p{margin:0;overflow-wrap:anywhere}\n.t-detail .t-ev{color:var(--sub)}\n.t-lbl{color:var(--sub);font-weight:600}\n.t-info{flex-wrap:wrap;gap:3px 6px;font-size:11.5px;color:var(--sub)}\n.t-info b{color:var(--fg);font-weight:600}\n.tracker button.t-bot{width:100%;border:0;border-bottom:1px solid var(--rule);border-radius:0;background:transparent;color:var(--fg);text-align:left;padding:9px 4px;display:grid;grid-template-columns:minmax(0,1fr) minmax(44px,22%) 26px 14px;align-items:center;gap:10px}\n.tracker button.t-bot:first-child{border-top:1px solid var(--rule)}\n.tracker button.t-bot:hover,.tracker button.t-bot:focus-visible{background:var(--surface);color:var(--fg)}\n.t-bot-info{display:grid;min-width:0;gap:2px}\n.t-bot-name{gap:6px;flex-wrap:wrap}\n.t-paused{font-size:10.5px;font-weight:600;color:var(--sub);border:1px dashed var(--rule);border-radius:4px;padding:0 5px;line-height:1.5}\n.t-minibar{display:flex;gap:2px;height:5px}\n.t-bot-count{font-weight:650;text-align:right;font-variant-numeric:tabular-nums}\n.t-empty{padding:14px 4px;color:var(--sub);font-size:12.5px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}\n.t-foot{gap:6px;flex-wrap:wrap;padding-top:2px;font-size:11.5px;color:var(--sub)}\n.t-readout{margin-right:auto}\n.tracker .t-foot button{display:inline-flex;align-items:center;gap:4px;min-height:27px;padding:3px 9px;border-radius:7px;font-size:11.5px;background:var(--bg);color:var(--fg);border:1px solid var(--rule)}\n.tracker .t-foot button:hover:not(:disabled){background:var(--surface);color:var(--fg)}\n.tracker :focus-visible{outline:2px solid var(--ring,var(--fg));outline-offset:2px}\n.tracker summary.t-sum:focus,.tracker button.t-bot:focus{outline:2px solid var(--ring,var(--fg));outline-offset:-2px}\n.t-note{font-size:11px;color:var(--sub)}\n@container (max-width:520px){\n  .tracker summary.t-sum{grid-template-columns:minmax(40px,min(36%,max-content)) minmax(0,1fr) auto 13px;gap:6px;row-gap:3px;padding:8px 2px}\n  .t-copy{display:contents}\n  .t-id{grid-area:1/1;font-size:11.5px;max-width:100%}\n  .t-top{grid-area:1/2}\n  .t-pill{grid-area:1/3;padding:2px 6px;font-size:11px}\n  .t-twist{grid-area:1/4}\n  .t-hint{grid-area:2/2/3/5}\n  .t-detail{margin:0 6px 9px 14px}\n  .tracker button.t-chip{padding:3px 6px;font-size:11.5px;gap:4px}\n}\n@container (max-width:360px){\n  .tracker summary.t-sum{grid-template-columns:minmax(36px,min(42%,max-content)) minmax(0,1fr) 13px;gap:5px;row-gap:3px}\n  .t-id{grid-area:1/1;font-size:11px;max-width:100%}\n  .t-top{grid-area:1/2}\n  .t-twist{grid-area:1/3}\n  .t-pill{grid-area:2/2/3/4;justify-self:start;font-size:11px;padding:2px 6px}\n  .t-hint{grid-area:3/2/4/4}\n  .t-detail{margin:0 4px 8px 10px}\n  .t-head-meta{margin-left:0}\n  .tracker button.t-bot{grid-template-columns:minmax(0,1fr) 26px 14px;gap:6px}\n  .t-minibar{display:none}\n}\n@media (prefers-reduced-motion:reduce){.tracker *{transition:none!important}}\n\n  :host{display:block;width:100%;container-type:inline-size;--background:transparent;--foreground:var(--dsw-alias-label-primary,inherit);\n    --muted-foreground:var(--dsw-alias-label-secondary,currentColor);\n    --muted:color-mix(in srgb,currentColor 7%,transparent);--border:color-mix(in srgb,currentColor 24%,transparent)}\n  button[aria-pressed=true]{background:#15645f;color:white;border-color:#15645f}\n  section{width:min(100%,65% + 220px,960px);margin-inline:auto;padding:clamp(8px,1.5cqi,16px);\n    gap:clamp(10px,1.2cqi,14px);font-size:clamp(14px,1.4cqi,16px)}\n  section>h2{font-size:1.2em}\n  section:has(>.iui-export[hidden])>h2{padding-inline-end:0}\n  section:has(.flow,.network){max-width:840px}\n  .flow,.network,figcaption{font-size:.9375em}\n  figure:has(>svg,>.plane){width:min(100%,640px);margin-inline:auto}\n",mount,evaluate,drawPlot,drawRelation,function registerUpdates(ctx,React,version,downloads){
  const name='dsh-intelligent-ui'
  const url='https://raw.githubusercontent.com/lyh20073/orca-intelligent-ui/main/dsh-index.json'
  const prefix=name+':updates:'
  const snapshot={state:'idle',downloads:downloads.visible,auto:false,busy:false}
  const listeners=new Set()
  const publish=changes=>{
    Object.assign(snapshot,changes)
    for(const listener of listeners)listener({...snapshot})
  }
  let market,disposed=false
  function unwrap(answer){
    if(!answer.ok)throw Error('DSH remote request failed')
    return answer.value
  }
  async function addIndex(){
    if(!market || snapshot.busy)return
    publish({busy:true})
    try{
      const sources=unwrap(await market.listIndexes()).map(s=>s.url)
      if(!sources.includes(url))unwrap(await market.setIndexes([...sources,url]))
    }catch{publish({state:'failed'});return}
    finally{publish({busy:false})}
    await check()
  }
  function automatic(){
    if(!market || !snapshot.auto || snapshot.busy)return
    try{
      const last=Number(localStorage.getItem(prefix+'last'))
      if(last<=Date.now() && Date.now()-last<86400000)return
      localStorage.setItem(prefix+'last',String(Date.now()))
      void check(true)
    }catch{publish({state:'storage',auto:false})}
  }
  async function check(auto=false,confirmed){
    if(snapshot.busy)return
    if(!market)return publish({state:'index'})
    publish({busy:true,state:'checking',target:null,latest:null,migration:null,versions:null})
    try{
      const sources=unwrap(await market.listIndexes())
      if(!sources.some(s=>s.url===url))return publish({state:'index'})
      const result=unwrap(await market.search(url,{text:name,sort:{kind:'index'},refresh:true,offset:0,limit:10}))
      const entry=result.entries.find(e=>e.name===name)
      if(!entry)throw Error()
      const versions=entry.versions.filter(v=>/^\d+\.\d+\.\d+$/.test(v.version))
      publish({versions})
      const latest=versions.find(v=>v.compatibility.compatible)
      if(!latest)return publish({state:'incompatible'})
      const installed=entry.installation.installedVersion
      publish({latest:latest.version})
      if(installed!==version)return publish({state:'restart'})
      if(installed===latest.version)return publish({state:'current'})
      if(entry.installation.status==='different-version')return publish({state:'ahead'})
      const spec=latest.install.spec
      if(!/^git\+https:\/\/github\.com\/lyh20073\/orca-intelligent-ui\.git#[a-f0-9]{40}$/.test(spec))
        throw Error()
      if(!latest.update)return publish({state:'source',migration:'dsh plugin --profile desktop add "'+spec+'"'})
      if(!auto && (confirmed?.spec!==spec || confirmed.version!==latest.version))
        return publish({state:'available',target:{version:latest.version,spec}})
      if(disposed || (auto && (!snapshot.auto || localStorage.getItem(prefix+'auto')!=='on')))return
      publish({state:'updating'})
      const {result:change,restore}=unwrap(await ctx.remote.pluginManager.updateBundle(name,latest.version,{spec}))
      if(restore?.application==='failed')return publish({state:'restore'})
      publish({state:change.application==='applied'?'updated':change.application==='restart-required'?'restart':'failed'})
    }catch{publish({state:'failed'})}
    finally{publish({busy:false})}
  }
  const h=React.createElement
  function Updates(){
    const [status,setStatus]=React.useState(()=>({...snapshot}))
    React.useEffect(()=>{listeners.add(setStatus);setStatus({...snapshot});return ()=>listeners.delete(setStatus)},[])
    const t=(en,zh)=>(document.documentElement.lang||navigator.language).startsWith('zh')?zh:en
    const messages={
      idle:t('Check for a compatible release','检查兼容的正式版'),
      confirm:t('Update this plugin? DSH may need to restart.','确认更新此插件？更新后可能需要重启 DSH。'),
      checking:t('Checking…','正在检查…'),updating:t('Updating…','正在更新…'),
      index:t('Enable Custom Plugin Index and add this source to Discover.','请开启自定义插件索引，并将下列来源添加到「发现」。'),
      current:t('Up to date.','已是最新版本。'),available:t('Update available.','发现新版本。'),
      ahead:t('No newer compatible release.','没有更高的兼容版本。'),
      updated:t('Update applied.','更新已应用。'),restart:t('Restart DSH and check the installed version.','请重启 DSH 并核对已安装版本。'),
      incompatible:t('No compatible stable release.','没有兼容的正式版。'),
      source:t('DSH cannot update this source in place. For desktop links or TGZ, review the following command to switch to the indexed commit.','当前来源不支持原地更新。桌面端如使用本地链接或 TGZ，可核对下方命令后切换到索引指定的提交。'),
      failed:t('Check the index, permissions and installed version in Plugins.','请在插件页检查索引、权限和已安装版本。'),
      restore:t('Restore failed. Check Installed before reinstalling.','回退失败，请先在「已安装」中核实插件状态。'),
      storage:t('Cannot save this preference.','无法保存偏好。')
    }
    const toggle=e=>{
      const auto=e.target.checked
      try{localStorage.setItem(prefix+'auto',auto?'on':'off');publish({auto});automatic()}
      catch{publish({state:'storage',auto:false})}
    }
    const toggleDownloads=e=>{
      const visible=e.target.checked
      try{localStorage.setItem(name+':downloads',visible?'on':'off')}
      catch{return publish({state:'storage'})}
      downloads.visible=visible
      for(const bar of downloads.bars)bar.hidden=!visible
      publish({downloads:visible})
    }
    const row={display:'flex',alignItems:'center',flexWrap:'wrap',gap:10}
    const muted={fontSize:'0.9em',opacity:0.72}
    const border='1px solid color-mix(in srgb, currentColor 16%, transparent)'
    const button=(label,onClick,plain=false)=>h('button',{type:'button',onClick,disabled:status.busy,
      style:{border:plain?'none':border,background:'transparent',color:'inherit',borderRadius:8,padding:'6px 10px',cursor:'pointer'}},label)
    const {state,target,versions}=status
    return h('section',{style:{display:'grid',gap:12,overflowWrap:'anywhere',borderTop:border,paddingTop:24}},
      h('div',{style:{...row,justifyContent:'space-between'}},
        h('h4',{style:{margin:0,fontSize:'1.1em',fontWeight:500}},t('Version','版本')),
        button(state==='idle'?t('Check for updates','检查更新'):t('Check again','重新检查'),()=>check(),true)),
      h('div',{style:{...row,padding:'14px 16px',border,borderRadius:16,background:'color-mix(in srgb, currentColor 6%, transparent)'}},
        h('span',{'aria-hidden':true,style:{fontSize:18,color:state==='current'?'#22a46b':'inherit'}},state==='current'?'✓':'ⓘ'),
        h('div',{role:'status',style:{flex:'1 1 200px'}},
          h('strong',null,messages[state]),
          h('div',{style:muted},t('Current ','当前版本 ')+version+(status.latest?t(' · Latest compatible ',' · 最新兼容版 ')+status.latest:''))),
        state==='available'&&button(t('Update','更新'),()=>publish({state:'confirm'})),
        state==='confirm'&&button(t('Cancel','取消'),()=>publish({state:'available'})),
        state==='confirm'&&button(t('Confirm update','确认更新'),()=>check(false,target)),
        state==='index'&&market&&button(t('Add this index','添加此索引'),addIndex),
        ['source','index'].includes(state)&&h('code',{style:{userSelect:'all',width:'100%'}},status.migration??url)),
      versions?.length>0&&h('details',null,h('summary',{style:{cursor:'pointer'}},t('Release history','历史版本')+' ('+versions.length+')'),
        ...versions.map(v=>h('div',{key:v.version,style:{...row,justifyContent:'space-between',borderBottom:border,padding:'10px 0'}},
          h('span',null,v.version),h('span',{style:muted},v.version===version?t('Current','当前版本'):
            v.compatibility.compatible?t('Compatible','兼容'):t('Incompatible','不兼容'),v.engines?.dsh?' · DSH '+v.engines.dsh:'')))),
      h('label',{style:row},h('input',{type:'checkbox',role:'switch',checked:status.downloads,onChange:toggleDownloads}),
        t('Show PNG / SVG download buttons','显示 PNG / SVG 下载按钮')),
      h('label',{style:row},h('input',{type:'checkbox',checked:status.auto,onChange:toggle,disabled:status.busy}),
        t('Auto-update stable releases','自动更新正式版'),
        h('span',{style:muted},t('On this client, at most once per day','仅此客户端，每天最多检查一次'))))
  }
  try{snapshot.auto=localStorage.getItem(prefix+'auto')==='on'}catch{}
  const slot='plugins.detail.section'
  ctx.slots.inject(slot,()=>ctx.slots.register({name:slot,id:name},({subject})=>
    subject.kind==='bundle' && subject.pkg.name===name && subject.pkg.installed ? h(Updates) : null))
  ctx.inject(['remote.pluginMarket'],scope=>{
    market=scope.remote.pluginMarket
    automatic()
    scope.effect(()=>()=>{market=null})
  })
  ctx.effect(()=>{
    const timer=setInterval(automatic,86400000)
    return ()=>{disposed=true;clearInterval(timer);listeners.clear()}
  })
},"4.5.0")
}});