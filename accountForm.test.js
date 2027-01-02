import test from "node:test";
import assert from "node:assert/strict";
import {accountError} from "./src/accountForm.js";

test("signup explains both forms of the six-character rejection",()=>{
  for(const error of [{status:422,message:"Password should be at least 6 characters."},{code:"weak_password"}]){
    assert.match(accountError(error,true),/6 characters/);
  }
});
test("only network failures suggest checking connectivity",()=>{
  for(const code of ["email_not_confirmed","user_already_exists","invalid_credentials","unexpected_failure"]){
    assert.doesNotMatch(accountError({code},false),/connection/);
  }
  assert.match(accountError({status:0},true),/connection/);
  assert.match(accountError({status:429},true),/wait/);
});
