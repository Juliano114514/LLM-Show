package com.tencent.qqshow.data
{
   import com.tencent.qqshow.core.View;
   import com.tencent.qqshow.data.bone.BoneBuddyString;
   
   public class CompoundBuddyString implements IModel
   {
      
      private static const SEPARATOR_CHAR:String = "#";
      
      private var _buddyString:IModel;
      
      private var _conf:BuddyConfig;
      
      public function CompoundBuddyString()
      {
         super();
      }
      
      public function initialize(param1:*) : void
      {
         this._conf = param1;
      }
      
      public function serialize(param1:View) : *
      {
         return null;
      }
      
      public function deserialize(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:Array = _loc4_.split(SEPARATOR_CHAR);
         var _loc6_:String = _loc5_[0];
         if(_loc6_ == "B1")
         {
            this._buddyString = new BoneBuddyString();
         }
         else
         {
            this._buddyString = new BuddyString();
         }
         if(this._conf)
         {
            this._buddyString.initialize(this._conf);
            return this._buddyString.deserialize(param1);
         }
         return null;
      }
   }
}

