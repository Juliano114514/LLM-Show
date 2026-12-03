package com.tencent.qqshow.bone
{
   import flash.display.InteractiveObject;
   
   public interface IEditorEngineAPI
   {
      
      function setEditMode(param1:int) : void;
      
      function loadItems(param1:Array) : void;
      
      function registerTips(param1:Class, param2:InteractiveObject, param3:String) : void;
      
      function removeTips(param1:Class, param2:InteractiveObject) : void;
      
      function boneMoved(param1:Array) : void;
      
      function setBoneTips(param1:Boolean, param2:int, param3:String = null) : void;
      
      function gotoPage(param1:int, param2:String = null) : void;
      
      function invokByBone(param1:String, param2:Object = null) : Object;
   }
}

